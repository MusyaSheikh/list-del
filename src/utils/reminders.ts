export function playSoftChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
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

export function formatReminderStatus(reminderTime: string, now: Date): {
  isOverdue: boolean;
  isDueNow: boolean;
  label: string;
} {
  const [hStr, mStr] = reminderTime.split(':');
  const targetMinutes = Number(hStr) * 60 + Number(mStr);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  if (nowMinutes > targetMinutes) {
    return { isOverdue: true, isDueNow: false, label: `Просрочено · ${reminderTime}` };
  }
  if (nowMinutes === targetMinutes) {
    return { isOverdue: false, isDueNow: true, label: `Сейчас · ${reminderTime}` };
  }
  return { isOverdue: false, isDueNow: false, label: reminderTime };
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
