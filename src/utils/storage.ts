import type { StorageLoadResult, Task } from '../types/task';

const STORAGE_KEY = 'list-del:tasks:v1';
const PROBE_KEY = 'list-del:storage-probe';

function isValidTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    typeof candidate.completed === 'boolean'
  );
}

export function canPersistToStorage(): boolean {
  try {
    window.localStorage.setItem(PROBE_KEY, '1');
    window.localStorage.removeItem(PROBE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function loadTasks(): StorageLoadResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const writable = canPersistToStorage();

    if (raw === null) {
      return { tasks: [], storageError: !writable };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { tasks: [], storageError: !writable };
    }

    const tasks = parsed.filter(isValidTask);
    return { tasks, storageError: !writable };
  } catch {
    return { tasks: [], storageError: true };
  }
}

export function saveTasks(tasks: Task[]): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}
