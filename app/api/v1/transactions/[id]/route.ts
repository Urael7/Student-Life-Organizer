import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { Transaction } from '@/lib/models/Transaction';
import { requireAuth, isAuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  const { id } = await context.params;

  try {
    const item = await Transaction.findOne({ _id: id, user: auth.id });
    if (!item) {
      return NextResponse.json({ message: 'Item not found' }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (error) {
    console.error('Transaction GET by id error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  const { id } = await context.params;

  try {
    const body = await request.json();
    const item = await Transaction.findOneAndUpdate(
      { _id: id, user: auth.id },
      body,
      { new: true }
    );
    if (!item) {
      return NextResponse.json({ message: 'Item not found' }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (error) {
    console.error('Transaction PATCH error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  const { id } = await context.params;

  try {
    const item = await Transaction.findOneAndDelete({ _id: id, user: auth.id });
    if (!item) {
      return NextResponse.json({ message: 'Item not found' }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Transaction DELETE error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
