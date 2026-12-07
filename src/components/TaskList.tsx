import { useState, type FormEvent } from 'react';
import type { CategoryId, Task, TaskDraft, ViewMode } from '../types/task';
import { CATEGORIES, CATEGORY_MAP } from '../utils/categories';
import {
  addDaysToIsoDate,
  addMinutesToTime,
  formatScheduleStatus,
  toLocalIsoDate,
} from '../utils/reminders';
import {
  BellIcon,
  BookmarkIcon,
  CalendarIcon,
  CheckIcon,
  EditIcon,
  TrashIcon,
} from './Icons';

interface TaskListProps {
  tasks: Task[];
  allTasksCount: number;
  viewMode: ViewMode;
  now: Date;
  onToggle: (id: string) => void;
  onUpdate: (id: string, draft: TaskDraft) => void;
  onDelete: (id: string, index: number) => void;
  onReorder: (fromId: string, toId: string) => void;
  onResetFilters: () => void;
  registerDeleteButton: (id: string, node: HTMLButtonElement | null) => void;
}

interface TaskRowProps {
  task: Task;
  index: number;
  now: Date;
  draggableEnabled: boolean;
  isDragOver: boolean;
  onToggle: (id: string) => void;
  onUpdate: (id: string, draft: TaskDraft) => void;
  onDelete: (id: string, index: number) => void;
  onDragStart: (id: string) => void;
  onDragOver: (id: string) => void;
  onDrop: (toId: string) => void;
  onDragEnd: () => void;
  registerDeleteButton: (id: string, node: HTMLButtonElement | null) => void;
}

function TaskRow({
  task,
  index,
  now,
  draggableEnabled,
  isDragOver,
  onToggle,
  onUpdate,
  onDelete,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  registerDeleteButton,
}: TaskRowProps) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftDescription, setDraftDescription] = useState(task.description);
  const [draftCategory, setDraftCategory] = useState<CategoryId>(task.category);
  const [draftDueDate, setDraftDueDate] = useState(task.dueDate ?? '');
  const [draftReminder, setDraftReminder] = useState(task.reminderTime ?? '');
  const [draftImportant, setDraftImportant] = useState(task.important);
  const [titleError, setTitleError] = useState(false);

  const openEditor = () => {
    setDraftTitle(task.title);
    setDraftDescription(task.description);
    setDraftCategory(task.category);
    setDraftDueDate(task.dueDate ?? '');
    setDraftReminder(task.reminderTime ?? '');
    setDraftImportant(task.important);
    setTitleError(false);
    setEditing(true);
  };

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const cleanTitle = draftTitle.trim();
    if (!cleanTitle) {
      setTitleError(true);
      return;
    }
    const effectiveDueDate = draftDueDate || (draftReminder ? toLocalIsoDate(new Date()) : null);
    onUpdate(task.id, {
      title: cleanTitle,
      description: draftDescription.trim(),
      category: draftCategory,
      dueDate: effectiveDueDate,
      reminderTime: draftReminder || null,
      important: draftImportant,
    });
    setEditing(false);
  };

  const categoryMeta = CATEGORY_MAP[task.category];
  const scheduleInfo = formatScheduleStatus(
    task.dueDate,
    task.reminderTime,
    now,
    task.completed
  );

  const hasMeta = task.category !== 'none' || Boolean(scheduleInfo) || task.important;

  if (editing) {
    return (
      <li className="task-row is-editing">
        <form className="inline-editor" onSubmit={handleSave} noValidate>
          <div className="detail-field">
            <label className="detail-label" htmlFor={`edit-title-${task.id}`}>
              Название задачи
            </label>
            <input
              id={`edit-title-${task.id}`}
              type="text"
              className={`task-input editor-title-input${titleError ? ' has-error' : ''}`}
              value={draftTitle}
              onChange={(event) => {
                setDraftTitle(event.target.value);
                if (titleError) setTitleError(false);
              }}
              autoFocus
            />
            {titleError && <p className="form-error">Введите название задачи</p>}
          </div>

          <div className="detail-field">
            <label className="detail-label" htmlFor={`edit-desc-${task.id}`}>
              Описание
            </label>
            <textarea
              id={`edit-desc-${task.id}`}
              className="detail-textarea"
              rows={2}
              value={draftDescription}
              onChange={(event) => setDraftDescription(event.target.value)}
              placeholder="Дополнительная заметка к делу"
            />
          </div>

          <div className="detail-field">
            <span className="detail-label">Категория</span>
            <div className="category-picker">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-option${draftCategory === cat.id ? ' is-selected' : ''}`}
                  onClick={() => setDraftCategory(cat.id)}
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
              <label className="detail-label" htmlFor={`edit-date-${task.id}`}>
                Срок / дата
              </label>
              <div className="reminder-controls">
                <div className="time-input-wrap">
                  <CalendarIcon size={14} />
                  <input
                    id={`edit-date-${task.id}`}
                    type="date"
                    className="time-input date-input"
                    value={draftDueDate}
                    onChange={(event) => setDraftDueDate(event.target.value)}
                  />
                </div>
                <div className="time-presets">
                  <button
                    type="button"
                    className="preset-btn"
                    onClick={() => setDraftDueDate(toLocalIsoDate(new Date()))}
                  >
                    Сегодня
                  </button>
                  <button
                    type="button"
                    className="preset-btn"
                    onClick={() => setDraftDueDate(addDaysToIsoDate(new Date(), 1))}
                  >
                    Завтра
                  </button>
                  <button
                    type="button"
                    className="preset-btn"
                    onClick={() => setDraftDueDate(addDaysToIsoDate(new Date(), 7))}
                  >
                    +неделя
                  </button>
                  {draftDueDate && (
                    <button
                      type="button"
                      className="preset-btn preset-clear"
                      onClick={() => setDraftDueDate('')}
                    >
                      Убрать
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="detail-field">
              <label className="detail-label" htmlFor={`edit-time-${task.id}`}>
                Время напоминания
              </label>
              <div className="reminder-controls">
                <div className="time-input-wrap">
                  <BellIcon size={14} />
                  <input
                    id={`edit-time-${task.id}`}
                    type="time"
                    className="time-input"
                    value={draftReminder}
                    onChange={(event) => setDraftReminder(event.target.value)}
                  />
                </div>
                <div className="time-presets">
                  <button
                    type="button"
                    className="preset-btn"
                    onClick={() => {
                      setDraftDueDate(toLocalIsoDate(new Date()));
                      setDraftReminder(addMinutesToTime(new Date(), 30));
                    }}
                  >
                    +30 мин
                  </button>
                  {draftReminder && (
                    <button
                      type="button"
                      className="preset-btn preset-clear"
                      onClick={() => setDraftReminder('')}
                    >
                      Убрать
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="editor-actions">
            <button
              type="button"
              className={`flag-toggle${draftImportant ? ' is-flagged' : ''}`}
              aria-pressed={draftImportant}
              onClick={() => setDraftImportant((prev) => !prev)}
            >
              <BookmarkIcon filled={draftImportant} size={14} />
              <span>Главное дело</span>
            </button>

            <div className="editor-buttons">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setEditing(false)}
              >
                Отмена
              </button>
              <button type="submit" className="save-btn">
                Сохранить
              </button>
            </div>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={`task-row${task.completed ? ' is-completed' : ''}${task.important ? ' is-important' : ''}${isDragOver ? ' is-drag-over' : ''}`}
      draggable={draggableEnabled}
      onDragStart={() => draggableEnabled && onDragStart(task.id)}
      onDragOver={(event) => {
        if (!draggableEnabled) return;
        event.preventDefault();
        onDragOver(task.id);
      }}
      onDrop={(event) => {
        if (!draggableEnabled) return;
        event.preventDefault();
        onDrop(task.id);
      }}
      onDragEnd={onDragEnd}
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

        <span className="task-content">
          <span className="task-title">{task.title}</span>

          {task.description && (
            <span className="task-description">{task.description}</span>
          )}

          {hasMeta && (
            <span className="task-meta">
              {task.important && (
                <span className="meta-item meta-important">
                  <BookmarkIcon filled size={12} />
                  <span>Главное</span>
                </span>
              )}
              {task.category !== 'none' && (
                <span className="meta-item">
                  <span
                    className="cat-dot"
                    style={{ backgroundColor: categoryMeta.colorVar }}
                    aria-hidden="true"
                  />
                  <span>{categoryMeta.label}</span>
                </span>
              )}
              {scheduleInfo && (
                <span
                  className={`meta-item meta-reminder${scheduleInfo.isOverdue ? ' is-overdue' : ''}${scheduleInfo.isDueNow ? ' is-due' : ''}`}
                >
                  {scheduleInfo.hasReminder ? (
                    <BellIcon size={12} />
                  ) : (
                    <CalendarIcon size={12} />
                  )}
                  <span>{scheduleInfo.label}</span>
                </span>
              )}
            </span>
          )}
        </span>
      </label>

      <div className="row-actions">
        <button
          type="button"
          className="row-icon-button edit-button"
          aria-label={`Редактировать задачу: ${task.title}`}
          onClick={openEditor}
        >
          <EditIcon />
        </button>
        <button
          ref={(node) => registerDeleteButton(task.id, node)}
          type="button"
          className="row-icon-button delete-button"
          aria-label={`Удалить задачу: ${task.title}`}
          onClick={() => onDelete(task.id, index)}
        >
          <TrashIcon />
        </button>
      </div>
    </li>
  );
}

export function TaskList({
  tasks,
  allTasksCount,
  viewMode,
  now,
  onToggle,
  onUpdate,
  onDelete,
  onReorder,
  onResetFilters,
  registerDeleteButton,
}: TaskListProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  if (allTasksCount === 0) {
    return (
      <div className="task-list-section" aria-label="Список дел">
        <div className="empty-state">
          <p className="empty-state-text">Здесь появится первое дело</p>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="task-list-section" aria-label="Список дел">
        <div className="empty-state empty-filtered">
          <p className="empty-state-text">По выбранным условиям задач нет</p>
          <button type="button" className="reset-filter-btn" onClick={onResetFilters}>
            Показать все
          </button>
        </div>
      </div>
    );
  }

  const handleDrop = (toId: string) => {
    if (draggingId && draggingId !== toId) {
      onReorder(draggingId, toId);
    }
    setDraggingId(null);
    setDragOverId(null);
  };

  if (viewMode === 'grouped') {
    const order: CategoryId[] = ['work', 'personal', 'home', 'ideas', 'none'];
    const groups = order
      .map((catId) => ({
        meta: CATEGORY_MAP[catId],
        items: tasks
          .map((task, idx) => ({ task, idx }))
          .filter(({ task }) => task.category === catId),
      }))
      .filter((group) => group.items.length > 0);

    return (
      <div className="task-list-section is-grouped">
        {groups.map((group) => (
          <div key={group.meta.id} className="category-group">
            <div className="category-group-header">
              <span
                className="cat-dot cat-dot-lg"
                style={{ backgroundColor: group.meta.colorVar }}
                aria-hidden="true"
              />
              <h2 className="category-group-title">{group.meta.label}</h2>
              <span className="category-group-count">{group.items.length}</span>
            </div>
            <ul className="task-list" aria-label={`Категория: ${group.meta.label}`}>
              {group.items.map(({ task, idx }) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  index={idx}
                  now={now}
                  draggableEnabled={false}
                  isDragOver={false}
                  onToggle={onToggle}
                  onUpdate={onUpdate}
                  onDelete={onDelete}
                  onDragStart={() => {}}
                  onDragOver={() => {}}
                  onDrop={() => {}}
                  onDragEnd={() => {}}
                  registerDeleteButton={registerDeleteButton}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="task-list-section">
      <ul className="task-list" aria-label="Список дел">
        {tasks.map((task, index) => (
          <TaskRow
            key={task.id}
            task={task}
            index={index}
            now={now}
            draggableEnabled={tasks.length > 1}
            isDragOver={dragOverId === task.id && draggingId !== task.id}
            onToggle={onToggle}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onDragStart={(id) => setDraggingId(id)}
            onDragOver={(id) => setDragOverId(id)}
            onDrop={handleDrop}
            onDragEnd={() => {
              setDraggingId(null);
              setDragOverId(null);
            }}
            registerDeleteButton={registerDeleteButton}
          />
        ))}
      </ul>
    </div>
  );
}
