import { NextResponse } from 'next/server';
import { analyzeSpending } from '@/lib/finance';
import { Transaction } from '@/lib/models/Transaction';
import { authedRoute, requestToday } from '@/lib/server/http';

const MAX_MONTHS = 24;

/** Spending for the last `?months=` calendar months (default 3), this month included. */
export const GET = authedRoute(async (request, user) => {
  const requested = Math.trunc(Number(request.nextUrl.searchParams.get('months')));
  const months = Math.min(requested > 0 ? requested : 3, MAX_MONTHS);
  const expenses = await Transaction.find({ user: user.id, type: 'expense' });
  return NextResponse.json(analyzeSpending(expenses, months, requestToday(request)));
});
