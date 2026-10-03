import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { Budget } from '@/lib/models/Budget';
import { requireAuth, isAuthError } from '@/lib/auth';

// GET /api/v1/budgets/current
export async function GET(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const budget = await Budget.findOne({ user: auth.id }).sort({ updatedAt: -1 });
    return NextResponse.json({ budget });
  } catch (error) {
    console.error('Budget GET error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/v1/budgets/current
export async function PUT(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const body = await request.json();
    const budget = await Budget.findOneAndUpdate(
      { user: auth.id },
      {
        month: body.month || 'Current Month',
        used: Number(body.used || 0),
        limit: Number(body.limit || 0),
        user: auth.id,
      },
      { new: true, upsert: true }
    );

    return NextResponse.json({ budget });
  } catch (error) {
    console.error('Budget PUT error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
