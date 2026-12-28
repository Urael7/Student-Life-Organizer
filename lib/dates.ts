/**
 * Calendar-date helpers. Dates are stored as `YYYY-MM-DD` strings, so they are
 * compared as calendar days and never shift with the server's time zone.
 */

const DAY_MS = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function toUtcMidnight(date: string): number {
  const match = ISO_DATE.exec(date);
  if (!match) return NaN;
  const [, year, month, day] = match.map(Number);
  const time = Date.UTC(year, month - 1, day);
  // Date.UTC rolls 2026-02-31 over to March; treat that as invalid.
  return new Date(time).toISOString().slice(0, 10) === date ? time : NaN;
}

export function isIsoDate(date: string): boolean {
  return !Number.isNaN(toUtcMidnight(date));
}

/** Today's date (`YYYY-MM-DD`) in the given IANA time zone, or the local one. */
export function todayIn(timeZone?: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Whole days from `today` until `date`; negative when past, NaN when invalid. */
export function daysUntil(date: string, today: string = todayIn()): number {
  return Math.round((toUtcMidnight(date) - toUtcMidnight(today)) / DAY_MS);
}

export function addDays(date: string, days: number): string {
  return new Date(toUtcMidnight(date) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The last `count` months ending with today's month, oldest first (`YYYY-MM`). */
export function lastMonths(count: number, today: string): string[] {
  const [year, month] = today.split('-').map(Number);
  return Array.from({ length: count }, (_, index) =>
    new Date(Date.UTC(year, month - 1 - (count - 1 - index), 1)).toISOString().slice(0, 7)
  );
}

/** `2026-12` -> `December 2026` */
export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
}

export function dueLabel(date: string, today: string = todayIn()): string {
  const days = daysUntil(date, today);
  if (Number.isNaN(days)) return 'No valid due date';
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days > 1) return `${days} days left`;
  return days === -1 ? '1 day overdue' : `${-days} days overdue`;
}

export function timeAgo(iso: string, now: number = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (Number.isNaN(seconds)) return '';
  if (seconds < 60) return 'Just now';
  const units: [number, string][] = [
    [604_800, 'week'],
    [86_400, 'day'],
    [3_600, 'hour'],
    [60, 'minute'],
  ];
  for (const [size, name] of units) {
    const value = Math.floor(seconds / size);
    if (value >= 1) return `${value} ${name}${value === 1 ? '' : 's'} ago`;
  }
  return 'Just now';
}

/** `2026-12-29` -> `Tue, Dec 29`, with the year when it is not this year. */
export function formatDate(date: string, today: string = todayIn()): string {
  const time = toUtcMidnight(date);
  if (Number.isNaN(time)) return date;
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: date.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
    timeZone: 'UTC',
  }).format(time);
}

/** `2026-12-28` -> `Monday` */
export function weekdayOf(date: string): string {
  return new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(
    toUtcMidnight(date)
  );
}
