import { useEffect, useRef, useState } from 'react';
import type { PaperTheme, Task } from '../types/task';
import type { FormattedCalendarDate } from '../utils/date';
import { formatClock, playSoftChime } from '../utils/reminders';
import { CheckIcon, MoonIcon, SunIcon, TimerIcon } from './Icons';

interface CalendarAsideProps {
  date: FormattedCalendarDate;
  now: Date;
  tasks: Task[];
  completedCount: number;
  totalCount: number;
  theme: PaperTheme;
  onToggleTheme: () => void;
}

const FOCUS_SECONDS = 25 * 60;

export function CalendarAside({
  date,
  now,
  tasks,
  completedCount,
  totalCount,
  theme,
  onToggleTheme,
}: CalendarAsideProps) {
  const isAllDone = totalCount > 0 && completedCount === totalCount;
  const prevAllDoneRef = useRef<boolean>(isAllDone);
  const [isStamping, setIsStamping] = useState(false);

  // Quiet Focus 25-minute paper timer
  const [timerOpen, setTimerOpen] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_SECONDS);

  useEffect(() => {
    const wasAllDone = prevAllDoneRef.current;
    prevAllDoneRef.current = isAllDone;

    if (!wasAllDone && isAllDone) {
      setIsStamping(true);
    } else if (!isAllDone) {
      setIsStamping(false);
    }
  }, [isAllDone]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playSoftChime();
          return FOCUS_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const progressText = `Выполнено ${completedCount} из ${totalCount}`;
  const clock = formatClock(now);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progressRatio = totalCount > 0 ? completedCount / totalCount : 0;

  return (
    <aside className="calendar-col" aria-label="Дата и прогресс">
      <div className="calendar-top">
        <div className="calendar-date">
          <time className="date-time" dateTime={date.isoDate} aria-label={date.fullLabel}>
            <span className="date-desktop" aria-hidden="true">
              <span className="date-month">{date.month}</span>
              <span className="date-day">{date.day}</span>
              <span className="date-weekday">{date.weekday}</span>
            </span>
            <span className="date-mobile" aria-hidden="true">
              {date.compact}
            </span>
          </time>

          <div className="day-rhythm" aria-hidden="true">
            <span className="day-clock">
              {clock.time} · {clock.partOfDay}
            </span>
            <span className="day-track">
              <span
                className="day-track-fill"
                style={{ width: `${Math.round(clock.dayRatio * 100)}%` }}
              />
            </span>
          </div>
        </div>

        <div className="margin-tools">
          <button
            type="button"
            className="margin-tool-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'paper' ? 'Включить вечернюю бумагу' : 'Включить светлую бумагу'}
            title={theme === 'paper' ? 'Вечерний режим бумаги' : 'Дневной режим бумаги'}
          >
            {theme === 'paper' ? <MoonIcon /> : <SunIcon />}
            <span className="margin-tool-label">
              {theme === 'paper' ? 'Сумерки' : 'Бумага'}
            </span>
          </button>

          <button
            type="button"
            className={`margin-tool-btn${timerOpen || timerRunning ? ' is-active' : ''}`}
            onClick={() => {
              if (!timerOpen) {
                setTimerOpen(true);
                setTimerRunning(true);
              } else {
                setTimerRunning((prev) => !prev);
              }
            }}
            aria-label="Таймер фокуса 25 минут"
            title="Тихий фокус — 25 минут"
          >
            <TimerIcon />
            <span className="margin-tool-label">
              {timerRunning ? `${mins}:${secs}` : 'Фокус'}
            </span>
          </button>
        </div>

        {timerOpen && (
          <div className="focus-card" aria-label="Таймер фокуса">
            <div className="focus-readout">{mins}:{secs}</div>
            <div className="focus-actions">
              <button
                type="button"
                className="focus-btn"
                onClick={() => setTimerRunning((prev) => !prev)}
              >
                {timerRunning ? 'Пауза' : 'Старт'}
              </button>
              <button
                type="button"
                className="focus-btn"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(FOCUS_SECONDS);
                }}
              >
                Сброс
              </button>
              <button
                type="button"
                className="focus-btn focus-close"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerOpen(false);
                }}
              >
                Скрыть
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="calendar-bottom">
        {totalCount > 0 && (
          <div className="ink-progress" aria-hidden="true">
            {totalCount <= 12 ? (
              <div className="ink-ticks">
                {tasks.map((task) => (
                  <span
                    key={task.id}
                    className={`ink-tick${task.completed ? ' is-done' : ''}`}
                  />
                ))}
              </div>
            ) : (
              <div className="ink-bar">
                <div
                  className="ink-bar-fill"
                  style={{ width: `${Math.round(progressRatio * 100)}%` }}
                />
              </div>
            )}
          </div>
        )}

        <div
          className={`progress-stamp${isAllDone ? ' is-complete' : ''}${isStamping ? ' is-stamping' : ''}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
          onAnimationEnd={() => setIsStamping(false)}
        >
          {isAllDone && (
            <span className="stamp-check" aria-hidden="true">
              <CheckIcon size={14} strokeWidth={2.4} />
            </span>
          )}
          <span className="stamp-label">{progressText}</span>
        </div>
      </div>
    </aside>
  );
}
