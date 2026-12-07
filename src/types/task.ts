export type CategoryId = 'none' | 'work' | 'personal' | 'home' | 'ideas';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  colorVar: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  reminderTime: string | null; // "HH:MM" local time today
  reminderNotifiedAt: string | null; // ISO date+time key once triggered
  important: boolean;
  completed: boolean;
  createdAt: number;
}

export interface TaskDraft {
  title: string;
  description: string;
  category: CategoryId;
  reminderTime: string | null;
  important: boolean;
}

export type StatusFilter = 'all' | 'active' | 'completed';
export type ViewMode = 'order' | 'grouped';
export type PaperTheme = 'paper' | 'dusk';

export interface StorageLoadResult {
  tasks: Task[];
  storageError: boolean;
}
