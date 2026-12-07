import { useEffect, useRef, useState } from 'react';
import type { FormattedCalendarDate } from '../utils/date';
import { CheckIcon } from './Icons';

interface CalendarAsideProps {
  date: FormattedCalendarDate;
  completedCount: number;
  totalCount: number;
}

export function CalendarAside({ date, completedCount, totalCount }: CalendarAsideProps) {
  const isAllDone = totalCount > 0 && completedCount === totalCount;
  const prevAllDoneRef = useRef<boolean>(isAllDone);
  const [isStamping, setIsStamping] = useState(false);

  useEffect(() => {
    const wasAllDone = prevAllDoneRef.current;
    prevAllDoneRef.current = isAllDone;

    if (!wasAllDone && isAllDone) {
      setIsStamping(true);
    } else if (!isAllDone) {
      setIsStamping(false);
    }
  }, [isAllDone]);

  const progressText = `Выполнено ${completedCount} из ${totalCount}`;

  return (
    <aside className="calendar-col" aria-label="Дата и прогресс">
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
      </div>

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
    </aside>
  );
}
