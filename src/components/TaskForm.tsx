import { useState, type FormEvent, type RefObject } from 'react';
import type { CategoryId, TaskDraft } from '../types/task';
import { CATEGORIES, CATEGORY_MAP } from '../utils/categories';
import {
  addDaysToIsoDate,
  addMinutesToTime,
  formatShortDueDate,
  toLocalIsoDate,
} from '../utils/reminders';
import { BellIcon, BookmarkIcon, CalendarIcon, SlidersIcon } from './Icons';

interface TaskFormProps {
  value: string;
  validationError: string | null;
  storageError: boolean;
  notificationPermission: NotificationPermission | 'unsupported';
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onSubmit: (draft: TaskDraft) => void;
  onRequestNotifications: () => void;
}

export function TaskForm({
  value,
  validationError,
  storageError,
  notificationPermission,
  inputRef,
  onChange,
  onSubmit,
  onRequestNotifications,
}: TaskFormProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<CategoryId>('none');
  const [dueDate, setDueDate] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [important, setImportant] = useState(false);

  const hasExtras =
    description.trim().length > 0 ||
    category !== 'none' ||
    dueDate.length > 0 ||
    reminderTime.length > 0 ||
    important;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = value.trim();
    const effectiveDueDate = dueDate || (reminderTime ? toLocalIsoDate(new Date()) : null);
    onSubmit({
      title: value,
      description: description.trim(),
      category,
      dueDate: effectiveDueDate,
      reminderTime: reminderTime || null,
      important,
    });

    if (trimmedTitle.length > 0) {
      setDescription('');
      setCategory('none');
      setDueDate('');
      setReminderTime('');
      setImportant(false);
      setDetailsOpen(false);
    }
  };

  const describedByIds: string[] = [];
  if (validationError) describedByIds.push('task-input-error');
  if (storageError) describedByIds.push('storage-warning');

  const now = new Date();
  const summaryParts: string[] = [];
  if (category !== 'none') summaryParts.push(CATEGORY_MAP[category].label);
  if (dueDate) summaryParts.push(formatShortDueDate(dueDate, now));
  if (reminderTime) summaryParts.push(reminderTime);
  if (important) summaryParts.push('Главное');
  if (description.trim()) summaryParts.push('с заметкой');

  return (
    <div className="task-form-block">
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="task-form-label-row">
          <label className="task-form-label" htmlFor="new-task-input">
            Новая задача
          </label>
          <button
            type="button"
            className={`details-toggle-btn${detailsOpen || hasExtras ? ' is-active' : ''}`}
            aria-expanded={detailsOpen}
            aria-controls="composer-details"
            onClick={() => setDetailsOpen((open) => !open)}
          >
            <SlidersIcon />
            <span>
              {summaryParts.length > 0
                ? summaryParts.join(' · ')
                : detailsOpen
                  ? 'Скрыть детали'
                  : 'Заметка, категория, срок'}
            </span>
          </button>
        </div>

        <div className="task-form-controls">
          <input
            ref={inputRef}
            id="new-task-input"
            name="taskTitle"
            type="text"
            className={`task-input${validationError ? ' has-error' : ''}`}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Например, забрать фотографии"
            autoComplete="off"
            enterKeyHint="done"
            aria-invalid={validationError ? 'true' : undefined}
            aria-describedby={describedByIds.length ? describedByIds.join(' ') : undefined}
          />
          <button type="submit" className="add-button">
            Добавить
          </button>
        </div>

        {validationError && (
          <p id="task-input-error" className="form-error" role="alert">
            {validationError}
          </p>
        )}

        {detailsOpen && (
          <div id="composer-details" className="composer-details">
            <div className="detail-field">
              <label className="detail-label" htmlFor="new-task-description">
                Описание
              </label>
              <textarea
                id="new-task-description"
                className="detail-textarea"
                rows={2}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Подробности, адрес, ссылка или заметка к задаче"
              />
            </div>

            <div className="detail-field">
              <span className="detail-label" id="composer-category-label">
                Категория
              </span>
              <div
                className="category-picker"
                role="radiogroup"
                aria-labelledby="composer-category-label"
              >
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="radio"
                    aria-checked={category === cat.id}
                    className={`category-option${category === cat.id ? ' is-selected' : ''}`}
                    onClick={() => setCategory(cat.id)}
                  >
                    <span
                      className="cat-dot"
                      style={{ backgroundColor: cat.colorVar }}
                      aria-hidden="true"
                    />
                    <span>{cat.id === 'none' ? 'Нет' : cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="detail-grid">
              <div className="detail-field">
                <label className="detail-label" htmlFor="new-task-due-date">
                  Срок / дата напоминания
                </label>
                <div className="reminder-controls">
                  <div className="time-input-wrap">
                    <CalendarIcon size={14} />
                    <input
                      id="new-task-due-date"
                      type="date"
                      className="time-input date-input"
                      value={dueDate}
                      onChange={(event) => setDueDate(event.target.value)}
                    />
                  </div>
                  <div className="time-presets">
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => setDueDate(toLocalIsoDate(new Date()))}
                    >
                      Сегодня
                    </button>
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => setDueDate(addDaysToIsoDate(new Date(), 1))}
                    >
                      Завтра
                    </button>
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => setDueDate(addDaysToIsoDate(new Date(), 3))}
                    >
                      +3 дня
                    </button>
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => setDueDate(addDaysToIsoDate(new Date(), 7))}
                    >
                      +неделя
                    </button>
                    {dueDate && (
                      <button
                        type="button"
                        className="preset-btn preset-clear"
                        onClick={() => setDueDate('')}
                      >
                        Убрать
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="detail-field">
                <label className="detail-label" htmlFor="new-task-reminder">
                  Время напоминания (по желанию)
                </label>
                <div className="reminder-controls">
                  <div className="time-input-wrap">
                    <BellIcon size={14} />
                    <input
                      id="new-task-reminder"
                      type="time"
                      className="time-input"
                      value={reminderTime}
                      onChange={(event) => setReminderTime(event.target.value)}
                    />
                  </div>
                  <div className="time-presets">
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => {
                        setDueDate(toLocalIsoDate(new Date()));
                        setReminderTime(addMinutesToTime(new Date(), 30));
                      }}
                    >
                      +30 мин
                    </button>
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => setReminderTime('10:00')}
                    >
                      10:00
                    </button>
                    <button
                      type="button"
                      className="preset-btn"
                      onClick={() => setReminderTime('18:00')}
                    >
                      18:00
                    </button>
                    {reminderTime && (
                      <button
                        type="button"
                        className="preset-btn preset-clear"
                        onClick={() => setReminderTime('')}
                      >
                        Убрать
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="detail-footer">
              <button
                type="button"
                className={`flag-toggle${important ? ' is-flagged' : ''}`}
                aria-pressed={important}
                onClick={() => setImportant((prev) => !prev)}
              >
                <BookmarkIcon filled={important} size={14} />
                <span>Главное дело</span>
              </button>

              {notificationPermission === 'default' && (
                <button
                  type="button"
                  className="notify-permission-btn"
                  onClick={onRequestNotifications}
                >
                  <BellIcon size={13} />
                  <span>Разрешить системные уведомления</span>
                </button>
              )}
              {notificationPermission === 'granted' && (
                <span className="notify-status">Уведомления браузера включены</span>
              )}
            </div>
          </div>
        )}
      </form>

      {storageError && (
        <p id="storage-warning" className="storage-warning" role="status" aria-live="polite">
          Браузер не смог сохранить список. После обновления изменения могут исчезнуть
        </p>
      )}
    </div>
  );
}
