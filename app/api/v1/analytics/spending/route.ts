import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { Transaction, ITransaction } from '@/lib/models/Transaction';
import { requireAuth, isAuthError } from '@/lib/auth';

function aggregateMonthly(transactions: ITransaction[]) {
  const buckets = new Map<string, number>();

  for (const transaction of transactions) {
    const date = new Date(transaction.date);

    if (Number.isNaN(date.getTime())) {
      continue;
    }

    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    buckets.set(
      key,
      (buckets.get(key) || 0) +
        Number(transaction.amount || 0) * (transaction.type === 'expense' ? 1 : -1)
    );
  }

  return [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, amount]) => ({ month, amount }));
}

function aggregateCategories(transactions: ITransaction[]) {
  const totals = new Map<string, number>();

  for (const transaction of transactions) {
    if (transaction.type !== 'expense') {
      continue;
    }

    totals.set(
      transaction.category,
      (totals.get(transaction.category) || 0) + Number(transaction.amount || 0)
    );
  }

  const totalAmount = [...totals.values()].reduce((sum, value) => sum + value, 0) || 1;

  return [...totals.entries()]
    .map(([name, amount]) => ({
      name,
      amount,
      percentage: Math.round((amount / totalAmount) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);
}

// GET /api/v1/analytics/spending
export async function GET(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const transactions = await Transaction.find({ user: auth.id });
    const monthly = aggregateMonthly(transactions);
    const categories = aggregateCategories(transactions);

    return NextResponse.json({ monthly, categories });
  } catch (error) {
    console.error('Analytics spending error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
