import type { Task } from '../types/task';
import { CheckIcon, TrashIcon } from './Icons';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string, index: number) => void;
  registerDeleteButton: (id: string, node: HTMLButtonElement | null) => void;
}

export function TaskList({
  tasks,
  onToggle,
  onDelete,
  registerDeleteButton,
}: TaskListProps) {
  if (tasks.length === 0) {
    return (
      <div className="task-list-section" aria-label="Список дел">
        <div className="empty-state">
          <p className="empty-state-text">Здесь появится первое дело</p>
        </div>
      </div>
    );
  }

  return (
    <div className="task-list-section">
      <ul className="task-list" aria-label="Список дел">
        {tasks.map((task, index) => (
          <li
            key={task.id}
            className={`task-row${task.completed ? ' is-completed' : ''}`}
          >
            <label className="task-toggle">
              <span className="checkbox-hit">
                <input
                  type="checkbox"
                  className="task-checkbox"
                  checked={task.completed}
                  onChange={() => onToggle(task.id)}
                />
                <span className="checkbox-box" aria-hidden="true">
                  <span className="checkbox-mark">
                    <CheckIcon size={13} strokeWidth={2.4} />
                  </span>
                </span>
              </span>
              <span className="task-title">{task.title}</span>
            </label>

            <button
              ref={(node) => registerDeleteButton(task.id, node)}
              type="button"
              className="delete-button"
              aria-label={`Удалить задачу: ${task.title}`}
              onClick={() => onDelete(task.id, index)}
            >
              <TrashIcon />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
