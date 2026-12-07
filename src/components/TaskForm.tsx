import type { FormEvent, RefObject } from 'react';

interface TaskFormProps {
  value: string;
  validationError: string | null;
  storageError: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function TaskForm({
  value,
  validationError,
  storageError,
  inputRef,
  onChange,
  onSubmit,
}: TaskFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const describedByIds: string[] = [];
  if (validationError) describedByIds.push('task-input-error');
  if (storageError) describedByIds.push('storage-warning');

  return (
    <div className="task-form-block">
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <label className="task-form-label" htmlFor="new-task-input">
          Новая задача
        </label>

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
      </form>

      {storageError && (
        <p id="storage-warning" className="storage-warning" role="status" aria-live="polite">
          Браузер не смог сохранить список. После обновления изменения могут исчезнуть
        </p>
      )}
    </div>
  );
}
