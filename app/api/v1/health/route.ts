import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ ok: true, service: 'student-life-organizer' });
  } catch (error) {
    // The details can hold the database address, so they stay in the server log.
    console.error('Health check failed:', error);
    return NextResponse.json({ ok: false, service: 'student-life-organizer' }, { status: 503 });
  }
}
