import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { User } from '@/lib/models/User';
import { requireAuth, isAuthError } from '@/lib/auth';

function publicUser(user: { _id: unknown; name: string; email: string; phone: string; major: string; year: string; studentId: string; bio: string; address: string; dateOfBirth: string; avatarUrl: string; theme: string }) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    major: user.major,
    year: user.year,
    studentId: user.studentId,
    bio: user.bio,
    address: user.address,
    dateOfBirth: user.dateOfBirth,
    avatarUrl: user.avatarUrl,
    theme: user.theme,
  };
}

export async function GET(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const user = await User.findById(auth.id);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ user: publicUser(user) });
  } catch (error) {
    console.error('Auth me error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
