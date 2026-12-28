import { NextResponse } from 'next/server';
import { Budget } from '@/lib/models/Budget';
import { currentBudget } from '@/lib/server/budget';
import { authedRoute, readJson, requestToday } from '@/lib/server/http';
import { budgetSchema } from '@/lib/validation';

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
