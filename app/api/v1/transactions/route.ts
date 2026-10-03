import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { Transaction } from '@/lib/models/Transaction';
import { requireAuth, isAuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const items = await Transaction.find({ user: auth.id }).sort({ createdAt: -1 });
    return NextResponse.json(items);
  } catch (error) {
    console.error('Transactions GET error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const body = await request.json();
    const item = await Transaction.create({ ...body, user: auth.id });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error('Transactions POST error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
