import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';

export async function GET() {
  try {
    await connectDB();
    await seedDatabase();
    return NextResponse.json({ ok: true, service: 'lms-backend' });
  } catch (error: any) {
    console.error('Health check error:', error);
    return NextResponse.json(
      { ok: false, service: 'lms-backend', error: error?.message || String(error) },
      { status: 500 }
    );
  }
}
