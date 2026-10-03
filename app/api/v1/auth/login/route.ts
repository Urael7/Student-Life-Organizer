import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { User, IUser } from '@/lib/models/User';

function createToken(user: IUser) {
  return jwt.sign(
    { id: user._id.toString(), email: user.email, name: user.name },
    process.env.JWT_SECRET!,
    { expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any }
  );
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  };
}

function publicUser(user: IUser) {
  return {
    id: user._id.toString(),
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

export async function POST(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    const token = createToken(user);
    const response = NextResponse.json({ user: publicUser(user), token });
    response.cookies.set('authToken', token, cookieOptions());
    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
