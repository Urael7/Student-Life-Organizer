import { describe, expect, it } from 'vitest';
import { formatClock, parseClassTime, toTimeInput, weeklyClassHours } from '@/lib/classTime';
import { addDays, daysUntil, dueLabel, isIsoDate, formatDate, lastMonths, timeAgo, todayIn, weekdayOf } from '@/lib/dates';
import { analyzeSpending, formatMoney, MoneyItem, sumOf } from '@/lib/finance';
import { contentDisposition } from '@/lib/server/files';
import { subjectStyle, uniqueSubjects } from '@/lib/subjects';

describe('dates', () => {
  it('uses the calendar day of the given time zone', () => {
    const lateEvening = new Date('2026-12-27T22:30:00Z');
    expect(todayIn('UTC', lateEvening)).toBe('2026-12-27');
    expect(todayIn('Africa/Addis_Ababa', lateEvening)).toBe('2026-12-28');
  });

  it('counts whole days, across years', () => {
    expect(daysUntil('2027-01-01', '2026-12-28')).toBe(4);
    expect(daysUntil('2026-12-28', '2026-12-28')).toBe(0);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('rejects dates that do not exist', () => {
    expect(isIsoDate('2028-02-29')).toBe(true);
    expect(isIsoDate('2026-02-31')).toBe(false);
    expect(isIsoDate('28/12/2026')).toBe(false);
  });

  it('describes due dates', () => {
    expect(dueLabel('2026-12-28', '2026-12-28')).toBe('Due today');
    expect(dueLabel('2026-12-27', '2026-12-28')).toBe('1 day overdue');
    expect(dueLabel('2027-01-02', '2026-12-28')).toBe('5 days left');
  });

  it('lists months back over a year boundary', () => {
    expect(lastMonths(3, '2026-01-31')).toEqual(['2025-11', '2025-12', '2026-01']);
  });

  it('names weekdays and shows the year only when it differs', () => {
    expect(weekdayOf('2026-12-28')).toBe('Monday');
    expect(formatDate('2026-12-29', '2026-12-28')).toBe('Tue, Dec 29');
    expect(formatDate('2027-01-02', '2026-12-28')).toBe('Sat, Jan 2, 2027');
  });

  it('formats elapsed time', () => {
    const now = Date.parse('2026-12-28T12:00:00Z');
    expect(timeAgo('2026-12-28T11:00:00Z', now)).toBe('1 hour ago');
    expect(timeAgo('2026-12-25T12:00:00Z', now)).toBe('3 days ago');
  });
});

describe('class times', () => {
  it('reads noon and midnight correctly', () => {
    expect(parseClassTime('12:00 PM - 1:30 PM')).toEqual({ start: 720, end: 810 });
    expect(parseClassTime('12:15 AM')).toEqual({ start: 15, end: null });
    expect(parseClassTime('after lunch')).toBeNull();
  });

  it('formats time input values', () => {
    expect(formatClock('00:05')).toBe('12:05 AM');
    expect(formatClock('14:30')).toBe('2:30 PM');
  });

  it('turns a stored time back into an input value', () => {
    expect(toTimeInput(parseClassTime('2:05 PM')?.start)).toBe('14:05');
    expect(toTimeInput(null)).toBe('');
  });

  it('adds up weekly hours', () => {
    expect(weeklyClassHours([{ time: '8:00 AM - 9:30 AM' }, { time: '2 PM - 3 PM' }])).toBe(2.5);
  });
});

describe('subject colours', () => {
  it('ignores capitals and never repaints a subject when one is added', () => {
    const order = uniqueSubjects(['Physics', 'physics ', 'History']);
    expect(order).toEqual(['physics', 'history']);
    expect(subjectStyle('PHYSICS', order)).toEqual(subjectStyle('Physics', [...order, 'art']));
    expect(subjectStyle('Physics', order)).not.toEqual(subjectStyle('History', order));
  });
});

describe('finance', () => {
  it('formats money', () => {
    expect(formatMoney(1250.5)).toBe('ETB 1,250.50');
    expect(formatMoney(-40)).toBe('-ETB 40.00');
  });

  const item = (values: Partial<MoneyItem>): MoneyItem => ({
    amount: 100,
    type: 'expense',
    status: 'completed',
    category: 'Food',
    date: '2026-12-10',
    ...values,
  });

  it('leaves out failed payments and other months', () => {
    const items = [item({}), item({ status: 'failed' }), item({ date: '2026-11-30' })];
    expect(sumOf(items, 'expense')).toBe(200);
    expect(sumOf(items, 'expense', '2026-12')).toBe(100);
  });

  it('never subtracts income from spending', () => {
    const items = [item({}), item({ type: 'income', amount: 5000, category: 'Salary' })];
    expect(analyzeSpending(items, 2, '2026-12-28')).toEqual({
      monthly: [
        { month: '2026-11', amount: 0 },
        { month: '2026-12', amount: 100 },
      ],
      categories: [{ name: 'Food', amount: 100, percentage: 100 }],
    });
  });
});

describe('download names', () => {
  it('keeps Amharic names valid as a header', () => {
    const header = contentDisposition('ማስታወሻ "1".pdf');
    expect(() => new Headers({ 'Content-Disposition': header })).not.toThrow();
    const encoded = header.split("filename*=UTF-8''")[1];
    expect(decodeURIComponent(encoded)).toBe('ማስታወሻ "1".pdf');
  });
});
