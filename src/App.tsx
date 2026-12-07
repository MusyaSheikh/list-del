import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CalendarAside } from './components/CalendarAside';
import { ReminderToast } from './components/ReminderToast';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { TaskToolbar } from './components/TaskToolbar';
import type {
  CategoryId,
  PaperTheme,
  StatusFilter,
  Task,
  TaskDraft,
  ViewMode,
} from './types/task';
import { formatCalendarDate, msUntilNextLocalMidnight } from './utils/date';
import { createTaskId } from './utils/id';
import {
  addDaysToIsoDate,
  addMinutesToSchedule,
  playSoftChime,
  toLocalIsoDate,
} from './utils/reminders';
import { loadTasks, loadTheme, saveTasks, saveTheme } from './utils/storage';

const EMPTY_INPUT_ERROR = 'Введите название задачи';

type PendingFocusTarget =
  | { type: 'input' }
  | { type: 'delete-button'; id: string }
  | null;

function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  return Notification.permission;
}

export function App() {
  const initialStorage = useMemo(() => loadTasks(), []);

  const [tasks, setTasks] = useState<Task[]>(initialStorage.tasks);
  const [storageError, setStorageError] = useState<boolean>(initialStorage.storageError);
  const [theme, setTheme] = useState<PaperTheme>(() => loadTheme());
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [now, setNow] = useState<Date>(() => new Date());

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('order');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReminderId, setActiveReminderId] = useState<string | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => getNotificationPermission());

  const inputRef = useRef<HTMLInputElement | null>(null);
  const deleteButtonsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingFocusRef = useRef<PendingFocusTarget>(null);
  const announcementTickRef = useRef(0);

  const announce = useCallback((message: string) => {
    announcementTickRef.current += 1;
    const suffix = announcementTickRef.current % 2 === 0 ? '' : '\u200B';
    setAnnouncement(`${message}${suffix}`);
  }, []);

  // Apply paper theme to root element cleanly
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dusk' ? '#1A1B19' : '#E9E6DF');
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    const root = document.documentElement;
    root.classList.add('theme-switching');
    const nextTheme: PaperTheme = theme === 'paper' ? 'dusk' : 'paper';
    setTheme(nextTheme);
    saveTheme(nextTheme);
    // Flush layout before re-enabling transitions on next frame
    void root.offsetHeight;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    });
  }, [theme]);

  // Keep local clock & midnight date rollover updated without modifying tasks
  useEffect(() => {
    const clockInterval = window.setInterval(() => {
      setNow(new Date());
    }, 15000);

    let midnightTimeout: number;
    const scheduleMidnight = () => {
      midnightTimeout = window.setTimeout(() => {
        setNow(new Date());
        scheduleMidnight();
      }, msUntilNextLocalMidnight(new Date()));
    };
    scheduleMidnight();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setNow(new Date());
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(clockInterval);
      window.clearTimeout(midnightTimeout);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const persistNextTasks = useCallback((nextTasks: Task[]) => {
    const saved = saveTasks(nextTasks);
    if (!saved) {
      setStorageError(true);
    }
  }, []);

  // Reminder engine: triggers gentle chime, paper toast, and optional browser notification
  useEffect(() => {
    const dateKey = toLocalIsoDate(now);
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const currentHHMM = `${hh}:${mm}`;

    const dueTask = tasks.find((task) => {
      if (task.completed || !task.reminderTime) return false;
      const targetDate = task.dueDate ?? dateKey;
      if (targetDate !== dateKey) return false;
      return (
        task.reminderTime === currentHHMM &&
        task.reminderNotifiedAt !== `${dateKey}@${currentHHMM}`
      );
    });

    if (!dueTask) return;

    const stamp = `${dateKey}@${currentHHMM}`;
    const nextTasks = tasks.map((t) =>
      t.id === dueTask.id ? { ...t, reminderNotifiedAt: stamp } : t
    );
    setTasks(nextTasks);
    persistNextTasks(nextTasks);
    setActiveReminderId(dueTask.id);
    playSoftChime();
    announce(`Напоминание: ${dueTask.title}`);

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification('Лист дел — напоминание', {
          body: dueTask.description
            ? `${dueTask.title}\n${dueTask.description}`
            : dueTask.title,
        });
      } catch {
        // Ignore browser notification restrictions
      }
    }
  }, [now, tasks, persistNextTasks, announce]);

  const handleRequestNotifications = useCallback(() => {
    if (typeof Notification === 'undefined') return;
    void Notification.requestPermission().then((result) => {
      setNotificationPermission(result);
    });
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

  const handleAddTask = useCallback(
    (draft: TaskDraft) => {
      const trimmed = draft.title.trim();

      if (trimmed.length === 0) {
        setValidationError(EMPTY_INPUT_ERROR);
        inputRef.current?.focus();
        return;
      }

      const nextTask: Task = {
        id: createTaskId(),
        title: trimmed,
        description: draft.description.trim(),
        category: draft.category,
        dueDate: draft.dueDate,
        reminderTime: draft.reminderTime,
        reminderNotifiedAt: null,
        important: draft.important,
        completed: false,
        createdAt: Date.now(),
      };

      const nextTasks = [...tasks, nextTask];
      setTasks(nextTasks);
      persistNextTasks(nextTasks);

      setInputValue('');
      setValidationError(null);
      // Ensure newly added task is visible if user was on completed-only filter
      if (statusFilter === 'completed') {
        setStatusFilter('all');
      }
      if (categoryFilter !== 'all' && draft.category !== categoryFilter) {
        setCategoryFilter('all');
      }
      announce(`Добавлена задача: ${trimmed}`);
      inputRef.current?.focus();
    },
    [tasks, statusFilter, categoryFilter, persistNextTasks, announce]
  );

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

      if (activeReminderId === id && toggledCompleted) {
        setActiveReminderId(null);
      }

      if (toggledTitle) {
        announce(
          toggledCompleted
            ? `Задача выполнена: ${toggledTitle}`
            : `Отметка снята с задачи: ${toggledTitle}`
        );
      }
    },
    [tasks, activeReminderId, persistNextTasks, announce]
  );

  const handleUpdateTask = useCallback(
    (id: string, draft: TaskDraft) => {
      const nextTasks = tasks.map((task) => {
        if (task.id !== id) return task;
        const scheduleChanged =
          task.dueDate !== draft.dueDate || task.reminderTime !== draft.reminderTime;
        return {
          ...task,
          title: draft.title.trim(),
          description: draft.description.trim(),
          category: draft.category,
          dueDate: draft.dueDate,
          reminderTime: draft.reminderTime,
          reminderNotifiedAt: scheduleChanged ? null : task.reminderNotifiedAt,
          important: draft.important,
        };
      });

      setTasks(nextTasks);
      persistNextTasks(nextTasks);
      announce(`Задача обновлена: ${draft.title.trim()}`);
    },
    [tasks, persistNextTasks, announce]
  );

  const handleSnoozeReminder = useCallback(
    (id: string) => {
      const next = addMinutesToSchedule(new Date(), 15);
      const nextTasks = tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              dueDate: next.dueDate,
              reminderTime: next.reminderTime,
              reminderNotifiedAt: null,
            }
          : task
      );
      setTasks(nextTasks);
      persistNextTasks(nextTasks);
      setActiveReminderId(null);
      announce(`Напоминание отложено на ${next.reminderTime}`);
    },
    [tasks, persistNextTasks, announce]
  );

  const handleSnoozeTomorrow = useCallback(
    (id: string) => {
      const tomorrowIso = addDaysToIsoDate(new Date(), 1);
      const nextTasks = tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              dueDate: tomorrowIso,
              reminderTime: task.reminderTime ?? '09:00',
              reminderNotifiedAt: null,
            }
          : task
      );
      setTasks(nextTasks);
      persistNextTasks(nextTasks);
      setActiveReminderId(null);
      announce('Напоминание перенесено на завтра');
    },
    [tasks, persistNextTasks, announce]
  );

  const visibleTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (categoryFilter !== 'all' && task.category !== categoryFilter) return false;
      if (q) {
        const hay = `${task.title} ${task.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, categoryFilter, searchQuery]);

  const handleDeleteTask = useCallback(
    (id: string, visibleIndex: number) => {
      const removed = tasks.find((task) => task.id === id);
      const nextVisible = visibleTasks.filter((task) => task.id !== id);
      const nextTasks = tasks.filter((task) => task.id !== id);

      if (nextVisible.length === 0) {
        pendingFocusRef.current = { type: 'input' };
      } else if (visibleIndex < nextVisible.length) {
        pendingFocusRef.current = { type: 'delete-button', id: nextVisible[visibleIndex].id };
      } else {
        pendingFocusRef.current = {
          type: 'delete-button',
          id: nextVisible[nextVisible.length - 1].id,
        };
      }

      if (activeReminderId === id) {
        setActiveReminderId(null);
      }

      setTasks(nextTasks);
      persistNextTasks(nextTasks);

      if (removed) {
        announce(`Удалена задача: ${removed.title}`);
      }
    },
    [tasks, visibleTasks, activeReminderId, persistNextTasks, announce]
  );

  const handleReorderTasks = useCallback(
    (fromId: string, toId: string) => {
      const fromIndex = tasks.findIndex((t) => t.id === fromId);
      const toIndex = tasks.findIndex((t) => t.id === toId);
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;

      const nextTasks = [...tasks];
      const [moved] = nextTasks.splice(fromIndex, 1);
      nextTasks.splice(toIndex, 0, moved);
      setTasks(nextTasks);
      persistNextTasks(nextTasks);
      announce(`Порядок задачи «${moved.title}» изменён`);
    },
    [tasks, persistNextTasks, announce]
  );

  const handleClearCompleted = useCallback(() => {
    const nextTasks = tasks.filter((t) => !t.completed);
    setTasks(nextTasks);
    persistNextTasks(nextTasks);
    if (statusFilter === 'completed') {
      setStatusFilter('all');
    }
    announce('Выполненные задачи очищены');
    inputRef.current?.focus();
  }, [tasks, statusFilter, persistNextTasks, announce]);

  const handleResetFilters = useCallback(() => {
    setStatusFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
  }, []);

  const formattedDate = useMemo(() => formatCalendarDate(now), [now]);
  const completedCount = useMemo(
    () => tasks.reduce((count, task) => count + (task.completed ? 1 : 0), 0),
    [tasks]
  );
  const activeReminderTask = useMemo(
    () => (activeReminderId ? tasks.find((t) => t.id === activeReminderId) ?? null : null),
    [activeReminderId, tasks]
  );

  return (
    <div className="desk">
      <div className="paper-grain" aria-hidden="true" />

      <main className="sheet">
        <CalendarAside
          date={formattedDate}
          now={now}
          tasks={tasks}
          completedCount={completedCount}
          totalCount={tasks.length}
          theme={theme}
          onToggleTheme={handleToggleTheme}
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
            notificationPermission={notificationPermission}
            inputRef={inputRef}
            onChange={handleInputChange}
            onSubmit={handleAddTask}
            onRequestNotifications={handleRequestNotifications}
          />

          <TaskToolbar
            tasks={tasks}
            statusFilter={statusFilter}
            categoryFilter={categoryFilter}
            viewMode={viewMode}
            searchQuery={searchQuery}
            onStatusChange={setStatusFilter}
            onCategoryChange={setCategoryFilter}
            onViewModeChange={setViewMode}
            onSearchChange={setSearchQuery}
            onClearCompleted={handleClearCompleted}
          />

          <TaskList
            tasks={visibleTasks}
            allTasksCount={tasks.length}
            viewMode={viewMode}
            now={now}
            onToggle={handleToggleTask}
            onUpdate={handleUpdateTask}
            onDelete={handleDeleteTask}
            onReorder={handleReorderTasks}
            onResetFilters={handleResetFilters}
            registerDeleteButton={registerDeleteButton}
          />
        </section>

        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
      </main>

      <ReminderToast
        task={activeReminderTask}
        now={now}
        onComplete={handleToggleTask}
        onSnooze={handleSnoozeReminder}
        onSnoozeTomorrow={handleSnoozeTomorrow}
        onDismiss={() => setActiveReminderId(null)}
      />
    </div>
  );
}

export default App;
