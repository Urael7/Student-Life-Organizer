import { lastMonths } from './dates';

export interface MoneyItem {
  amount: number;
  type: 'income' | 'expense';
  status?: string;
  category: string;
  date: string;
}

/** Failed payments never moved money, so they are left out of every total. */
export function sumOf(items: MoneyItem[], type: MoneyItem['type'], month?: string): number {
  return items
    .filter(
      (item) =>
        item.type === type &&
        item.status !== 'failed' &&
        (month === undefined || item.date.startsWith(month))
    )
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

/** Expense totals per calendar month and per category, for the last `count` months. */
export function analyzeSpending(items: MoneyItem[], count: number, today: string) {
  const months = lastMonths(count, today);
  const monthly = months.map((month) => ({ month, amount: sumOf(items, 'expense', month) }));

  const totals = new Map<string, number>();
  for (const item of items) {
    if (item.type !== 'expense' || item.status === 'failed') continue;
    if (!months.includes(item.date.slice(0, 7))) continue;
    totals.set(item.category, (totals.get(item.category) ?? 0) + Number(item.amount || 0));
  }

  const total = [...totals.values()].reduce((sum, amount) => sum + amount, 0);
  const categories = [...totals.entries()]
    .map(([name, amount]) => ({
      name,
      amount,
      percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return { monthly, categories };
}

/** `1250.5` -> `ETB 1,250.50` */
export function formatMoney(amount: number): string {
  const value = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? '-' : ''}ETB ${value}`;
}
