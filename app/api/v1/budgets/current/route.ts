import { NextResponse } from 'next/server';
import { sumOf } from '@/lib/finance';
import { Budget } from '@/lib/models/Budget';
import { Transaction } from '@/lib/models/Transaction';
import { authedRoute, readJson, requestToday } from '@/lib/server/http';
import { budgetSchema } from '@/lib/validation';

/** This month's budget. `limit` is 0 until the user sets one. */
async function currentBudget(userId: string, today: string) {
  const month = today.slice(0, 7);
  const [budget, expenses] = await Promise.all([
    Budget.findOne({ user: userId }).sort({ updatedAt: -1 }),
    Transaction.find({ user: userId, type: 'expense', date: { $regex: `^${month}` } }),
  ]);
  return { month, limit: budget?.limit ?? 0, used: sumOf(expenses, 'expense', month) };
}

export const GET = authedRoute(async (request, user) =>
  NextResponse.json({ budget: await currentBudget(user.id, requestToday(request)) })
);

export const PUT = authedRoute(async (request, user) => {
  const { limit } = await readJson(request, budgetSchema);
  await Budget.findOneAndUpdate(
    { user: user.id },
    { limit },
    { upsert: true, sort: { updatedAt: -1 } }
  );
  return NextResponse.json({ budget: await currentBudget(user.id, requestToday(request)) });
});
