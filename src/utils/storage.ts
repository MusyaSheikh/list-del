import type { PaperTheme, StorageLoadResult, Task } from '../types/task';
import { isCategoryId } from './categories';

const STORAGE_KEY = 'list-del:tasks:v1';
const THEME_KEY = 'list-del:theme:v1';
const PROBE_KEY = 'list-del:storage-probe';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

function normalizeTask(value: unknown, fallbackIndex: number): Task | null {
  if (!value || typeof value !== 'object') return null;
  const c = value as Record<string, unknown>;
  if (
    typeof c.id !== 'string' ||
    c.id.length === 0 ||
    typeof c.title !== 'string' ||
    c.title.trim().length === 0 ||
    typeof c.completed !== 'boolean'
  ) {
    return null;
  }

  return {
    id: c.id,
    title: c.title,
    description: typeof c.description === 'string' ? c.description : '',
    category: isCategoryId(c.category) ? c.category : 'none',
    dueDate:
      typeof c.dueDate === 'string' && DATE_RE.test(c.dueDate)
        ? c.dueDate
        : null,
    reminderTime:
      typeof c.reminderTime === 'string' && TIME_RE.test(c.reminderTime)
        ? c.reminderTime
        : null,
    reminderNotifiedAt:
      typeof c.reminderNotifiedAt === 'string' ? c.reminderNotifiedAt : null,
    important: typeof c.important === 'boolean' ? c.important : false,
    completed: c.completed,
    createdAt: typeof c.createdAt === 'number' ? c.createdAt : fallbackIndex,
  };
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

    const tasks = parsed
      .map((item, idx) => normalizeTask(item, idx))
      .filter((item): item is Task => item !== null);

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

export function loadTheme(): PaperTheme {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return raw === 'dusk' ? 'dusk' : 'paper';
  } catch {
    return 'paper';
  }
}

export function saveTheme(theme: PaperTheme): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors for theme preference
  }
}
