/** Helpers for class times stored as `8:00 AM - 9:30 AM`. */

const CLOCK = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)/gi;

/** Start and end in minutes after midnight, or null when unreadable. */
export function parseClassTime(time: string): { start: number; end: number | null } | null {
  const [start, end] = [...time.matchAll(CLOCK)].map(([, hour, minute, period]) => {
    const base = (Number(hour) % 12) + (period.toLowerCase() === 'pm' ? 12 : 0);
    return base * 60 + Number(minute ?? 0);
  });
  if (start === undefined) return null;
  return { start, end: end !== undefined && end > start ? end : null };
}

/** `14:30` (from a time input) -> `2:30 PM` */
export function formatClock(value: string): string {
  const [hour, minute] = value.split(':').map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

/** Scheduled class hours per week, rounded to one decimal place. */
export function weeklyClassHours(items: { time: string }[]): number {
  const minutes = items.reduce((total, { time }) => {
    const parsed = parseClassTime(time);
    return total + (parsed?.end ? parsed.end - parsed.start : 0);
  }, 0);
  return Math.round((minutes / 60) * 10) / 10;
}

/** Minutes after midnight -> `14:30`, the value a time input expects. */
export function toTimeInput(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined) return '';
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function byStartTime(a: { time: string }, b: { time: string }): number {
  return (parseClassTime(a.time)?.start ?? 1440) - (parseClassTime(b.time)?.start ?? 1440);
}
