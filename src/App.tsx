import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CalendarAside } from './components/CalendarAside';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import type { Task } from './types/task';
import { formatCalendarDate, msUntilNextLocalMidnight } from './utils/date';
import { createTaskId } from './utils/id';
import { loadTasks, saveTasks } from './utils/storage';

const EMPTY_INPUT_ERROR = 'Введите название задачи';

type PendingFocusTarget =
  | { type: 'input' }
  | { type: 'delete-button'; id: string }
  | null;

export function App() {
  const initialStorage = useMemo(() => loadTasks(), []);

  const [tasks, setTasks] = useState<Task[]>(initialStorage.tasks);
  const [storageError, setStorageError] = useState<boolean>(initialStorage.storageError);
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [today, setToday] = useState<Date>(() => new Date());

  const inputRef = useRef<HTMLInputElement | null>(null);
  const deleteButtonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingFocusRef = useRef<PendingFocusTarget>(null);
  const announcementTickRef = useRef(0);

  const announce = useCallback((message: string) => {
    announcementTickRef.current += 1;
    // Alternate trailing non-breaking space when identical messages fire consecutively
    const suffix = announcementTickRef.current % 2 === 0 ? '' : '\u200B';
    setAnnouncement(`${message}${suffix}`);
  }, []);

  // Automatically refresh only the calendar caption when the local date rolls over
  useEffect(() => {
    let timeoutId: number;
    const scheduleNextTick = () => {
      const delay = msUntilNextLocalMidnight(new Date());
      timeoutId = window.setTimeout(() => {
        setToday(new Date());
        scheduleNextTick();
      }, delay);
    };

    scheduleNextTick();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const now = new Date();
        setToday((prev) =>
          prev.getFullYear() === now.getFullYear() &&
          prev.getMonth() === now.getMonth() &&
          prev.getDate() === now.getDate()
            ? prev
            : now
        );
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const persistNextTasks = useCallback((nextTasks: Task[]) => {
    const saved = saveTasks(nextTasks);
    if (!saved) {
      setStorageError(true);
    }
  }, []);

  const registerDeleteButton = useCallback((id: string, node: HTMLButtonElement | null) => {
    if (node) {
      deleteButtonsRef.current.set(id, node);
    } else {
      deleteButtonsRef.current.delete(id);
    }
  }, []);

  useLayoutEffect(() => {
    const target = pendingFocusRef.current;
    if (!target) return;
    pendingFocusRef.current = null;

    if (target.type === 'input') {
      inputRef.current?.focus();
      return;
    }

    const button = deleteButtonsRef.current.get(target.id);
    if (button) {
      button.focus();
    } else {
      inputRef.current?.focus();
    }
  }, [tasks]);

  const handleInputChange = useCallback(
    (nextValue: string) => {
      setInputValue(nextValue);
      if (validationError !== null) {
        setValidationError(null);
      }
    },
    [validationError]
  );

  const handleAddTask = useCallback(() => {
    const trimmed = inputValue.trim();

    if (trimmed.length === 0) {
      setValidationError(EMPTY_INPUT_ERROR);
      inputRef.current?.focus();
      return;
    }

    const nextTask: Task = {
      id: createTaskId(),
      title: trimmed,
      completed: false,
    };

    const nextTasks = [...tasks, nextTask];
    setTasks(nextTasks);
    persistNextTasks(nextTasks);

    setInputValue('');
    setValidationError(null);
    announce(`Добавлена задача: ${trimmed}`);
    inputRef.current?.focus();
  }, [inputValue, tasks, persistNextTasks, announce]);

  const handleToggleTask = useCallback(
    (id: string) => {
      let toggledTitle = '';
      let toggledCompleted = false;

      const nextTasks = tasks.map((task) => {
        if (task.id !== id) return task;
        toggledTitle = task.title;
        toggledCompleted = !task.completed;
        return { ...task, completed: toggledCompleted };
      });

      setTasks(nextTasks);
      persistNextTasks(nextTasks);

      if (toggledTitle) {
        announce(
          toggledCompleted
            ? `Задача выполнена: ${toggledTitle}`
            : `Отметка снята с задачи: ${toggledTitle}`
        );
      }
    },
    [tasks, persistNextTasks, announce]
  );

  const handleDeleteTask = useCallback(
    (id: string, index: number) => {
      const removed = tasks[index];
      const nextTasks = tasks.filter((task) => task.id !== id);

      if (nextTasks.length === 0) {
        pendingFocusRef.current = { type: 'input' };
      } else if (index < nextTasks.length) {
        pendingFocusRef.current = { type: 'delete-button', id: nextTasks[index].id };
      } else {
        pendingFocusRef.current = {
          type: 'delete-button',
          id: nextTasks[nextTasks.length - 1].id,
        };
      }

      setTasks(nextTasks);
      persistNextTasks(nextTasks);

      if (removed) {
        announce(`Удалена задача: ${removed.title}`);
      }
    },
    [tasks, persistNextTasks, announce]
  );

  const formattedDate = useMemo(() => formatCalendarDate(today), [today]);
  const completedCount = useMemo(
    () => tasks.reduce((count, task) => count + (task.completed ? 1 : 0), 0),
    [tasks]
  );

  return (
    <div className="desk">
      <main className="sheet">
        <CalendarAside
          date={formattedDate}
          completedCount={completedCount}
          totalCount={tasks.length}
        />

        <div className="margin-rule" aria-hidden="true" />

        <section className="workspace" aria-labelledby="page-title">
          <header className="workspace-header">
            <h1 id="page-title" className="page-title">
              Лист дел
            </h1>
          </header>

          <TaskForm
            value={inputValue}
            validationError={validationError}
            storageError={storageError}
            inputRef={inputRef}
            onChange={handleInputChange}
            onSubmit={handleAddTask}
          />

          <TaskList
            tasks={tasks}
            onToggle={handleToggleTask}
            onDelete={handleDeleteTask}
            registerDeleteButton={registerDeleteButton}
          />
        </section>

        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
      </main>
    </div>
  );
}

export default App;
