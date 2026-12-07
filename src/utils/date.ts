export interface FormattedCalendarDate {
  month: string;
  day: string;
  weekday: string;
  compact: string;
  isoDate: string;
  fullLabel: string;
}

const MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
];

const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const WEEKDAYS_LONG = [
  'воскресенье',
  'понедельник',
  'вторник',
  'среда',
  'четверг',
  'пятница',
  'суббота',
];

const WEEKDAYS_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export function formatCalendarDate(date: Date): FormattedCalendarDate {
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const dayNum = date.getDate();
  const weekdayIndex = date.getDay();

  const month = MONTHS_NOMINATIVE[monthIndex] ?? '';
  const monthGenitive = MONTHS_GENITIVE[monthIndex] ?? '';
  const weekday = WEEKDAYS_LONG[weekdayIndex] ?? '';
  const weekdayShort = WEEKDAYS_SHORT[weekdayIndex] ?? '';

  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(dayNum).padStart(2, '0');

  return {
    month,
    day: String(dayNum),
    weekday,
    compact: `${dayNum} ${monthGenitive}, ${weekdayShort}`,
    isoDate: `${year}-${mm}-${dd}`,
    fullLabel: `${dayNum} ${monthGenitive} ${year}, ${weekday}`,
  };
}

export function msUntilNextLocalMidnight(now: Date): number {
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    500
  );
  return Math.max(1000, nextMidnight.getTime() - now.getTime());
}
