export interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export interface StorageLoadResult {
  tasks: Task[];
  storageError: boolean;
}
