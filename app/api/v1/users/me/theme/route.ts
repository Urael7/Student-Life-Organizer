import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { User } from '@/lib/models/User';
import { requireAuth, isAuthError } from '@/lib/auth';

// PATCH /api/v1/users/me/theme
export async function PATCH(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const body = await request.json();
    const theme = body.theme === 'dark' ? 'dark' : 'light';
    const user = await User.findByIdAndUpdate(auth.id, { theme }, { new: true });

    return NextResponse.json({ theme: user!.theme });
  } catch (error) {
    console.error('Theme update error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
