const MONTHS_SHORT_GENITIVE = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

export function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysToIsoDate(baseDate: Date, deltaDays: number): string {
  const next = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + deltaDays
  );
  return toLocalIsoDate(next);
}

function parseIsoDate(isoDate: string): { year: number; month: number; day: number } | null {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return { year: parts[0], month: parts[1], day: parts[2] };
}

function dayDiffFromToday(isoDate: string, now: Date): number {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return 0;
  const target = new Date(parsed.year, parsed.month - 1, parsed.day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (24 * 60 * 60 * 1000));
}

export function formatShortDueDate(isoDate: string, now: Date): string {
  const diff = dayDiffFromToday(isoDate, now);
  if (diff === 0) return 'Сегодня';
  if (diff === 1) return 'Завтра';
  if (diff === -1) return 'вчера';

  const parsed = parseIsoDate(isoDate);
  if (!parsed) return isoDate;
  const monthLabel = MONTHS_SHORT_GENITIVE[parsed.month - 1] ?? '';
  const yearSuffix = parsed.year !== now.getFullYear() ? ` ${parsed.year}` : '';
  return `${parsed.day} ${monthLabel}${yearSuffix}`;
}

export function playSoftChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5 calm acoustic bell fifth
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.7);
    });

    window.setTimeout(() => {
      void ctx.close();
    }, 1100);
  } catch {
    // Ignore autoplay restriction or missing Web Audio API
  }
}

export function formatScheduleStatus(
  dueDate: string | null,
  reminderTime: string | null,
  now: Date,
  completed: boolean
): {
  isOverdue: boolean;
  isDueNow: boolean;
  hasReminder: boolean;
  label: string;
} | null {
  if (!dueDate && !reminderTime) return null;

  const todayIso = toLocalIsoDate(now);
  const effectiveDate = dueDate ?? todayIso;
  const diff = dayDiffFromToday(effectiveDate, now);
  const dateText = formatShortDueDate(effectiveDate, now);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  let targetMinutes: number | null = null;
  if (reminderTime) {
    const [hStr, mStr] = reminderTime.split(':');
    targetMinutes = Number(hStr) * 60 + Number(mStr);
  }

  let isOverdue = false;
  let isDueNow = false;

  if (!completed) {
    if (diff < 0) {
      isOverdue = true;
    } else if (diff === 0 && targetMinutes !== null) {
      if (nowMinutes > targetMinutes) {
        isOverdue = true;
      } else if (nowMinutes === targetMinutes) {
        isDueNow = true;
      }
    }
  }

  let baseLabel: string;
  if (dueDate && reminderTime) {
    baseLabel =
      diff === 0 || diff === 1
        ? `${dateText} · ${reminderTime}`
        : diff < 0
          ? `${dateText} · ${reminderTime}`
          : `До ${dateText} · ${reminderTime}`;
  } else if (dueDate) {
    baseLabel =
      diff === 0 || diff === 1 ? dateText : diff < 0 ? dateText : `До ${dateText}`;
  } else {
    baseLabel = reminderTime ?? '';
  }

  if (isDueNow && reminderTime) {
    return {
      isOverdue: false,
      isDueNow: true,
      hasReminder: true,
      label: `Сейчас · ${reminderTime}`,
    };
  }

  if (isOverdue) {
    return {
      isOverdue: true,
      isDueNow: false,
      hasReminder: Boolean(reminderTime),
      label: `Просрочено · ${baseLabel}`,
    };
  }

  return {
    isOverdue: false,
    isDueNow: false,
    hasReminder: Boolean(reminderTime),
    label: baseLabel,
  };
}

export function addMinutesToSchedule(
  baseDate: Date,
  deltaMinutes: number
): { dueDate: string; reminderTime: string } {
  const next = new Date(baseDate.getTime() + deltaMinutes * 60 * 1000);
  const hh = String(next.getHours()).padStart(2, '0');
  const mm = String(next.getMinutes()).padStart(2, '0');
  return {
    dueDate: toLocalIsoDate(next),
    reminderTime: `${hh}:${mm}`,
  };
}

export function addMinutesToTime(baseDate: Date, deltaMinutes: number): string {
  const next = new Date(baseDate.getTime() + deltaMinutes * 60 * 1000);
  const hh = String(next.getHours()).padStart(2, '0');
  const mm = String(next.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatClock(date: Date): { time: string; partOfDay: string; dayRatio: number } {
  const h = date.getHours();
  const m = date.getMinutes();
  const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  let partOfDay = 'день';
  if (h < 6) partOfDay = 'ночь';
  else if (h < 12) partOfDay = 'утро';
  else if (h < 18) partOfDay = 'день';
  else partOfDay = 'вечер';

  const dayRatio = Math.min(1, Math.max(0, (h * 60 + m) / (24 * 60)));
  return { time, partOfDay, dayRatio };
}
