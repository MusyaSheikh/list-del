import type { Task } from '../types/task';
import { BellIcon, CheckIcon, CloseIcon } from './Icons';

interface ReminderToastProps {
  task: Task | null;
  onComplete: (id: string) => void;
  onSnooze: (id: string) => void;
  onDismiss: () => void;
}

export function ReminderToast({ task, onComplete, onSnooze, onDismiss }: ReminderToastProps) {
  if (!task) return null;

  return (
    <div className="reminder-toast" role="alertdialog" aria-label="Напоминание о задаче">
      <div className="reminder-toast-accent" aria-hidden="true" />
      <div className="reminder-toast-body">
        <div className="reminder-toast-top">
          <span className="reminder-toast-kicker">
            <BellIcon size={13} />
            <span>Напоминание · {task.reminderTime}</span>
          </span>
          <button
            type="button"
            className="toast-close-btn"
            aria-label="Закрыть напоминание"
            onClick={onDismiss}
          >
            <CloseIcon size={14} />
          </button>
        </div>

        <p className="reminder-toast-title">{task.title}</p>
        {task.description && <p className="reminder-toast-desc">{task.description}</p>}

        <div className="reminder-toast-actions">
          <button
            type="button"
            className="toast-primary-btn"
            onClick={() => onComplete(task.id)}
          >
            <CheckIcon size={13} strokeWidth={2.4} />
            <span>Выполнено</span>
          </button>
          <button
            type="button"
            className="toast-secondary-btn"
            onClick={() => onSnooze(task.id)}
          >
            Отложить +15 мин
          </button>
        </div>
      </div>
    </div>
  );
}
