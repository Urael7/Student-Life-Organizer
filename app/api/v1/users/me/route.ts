import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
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

function getAvatarBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db!, {
    bucketName: 'avatarUploads',
  });
}

// GET /api/v1/users/me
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
    console.error('Users me GET error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/v1/users/me
export async function PATCH(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const body = await request.json();

    const allowedFields = [
      'name', 'email', 'phone', 'major', 'year',
      'studentId', 'bio', 'address', 'dateOfBirth', 'avatarUrl',
    ];

    const updates: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] = field === 'email'
          ? String(body[field]).toLowerCase().trim()
          : body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ message: 'No valid fields to update' }, { status: 400 });
    }

    if (updates.email) {
      const existingUser = await User.findOne({
        email: updates.email,
        _id: { $ne: auth.id },
      });
      if (existingUser) {
        return NextResponse.json({ message: 'Email already exists' }, { status: 409 });
      }
    }

    const user = await User.findByIdAndUpdate(auth.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ user: publicUser(user) });
  } catch (error) {
    console.error('Users me PATCH error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/v1/users/me (avatar upload)
export async function POST(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const formData = await request.formData();
    const file = formData.get('avatar') as File | null;

    if (!file) {
      return NextResponse.json({ message: 'No image uploaded' }, { status: 400 });
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ message: 'File must be an image' }, { status: 400 });
    }

    const user = await User.findById(auth.id);
    if (!user) {
      return NextResponse.json({ message: 'User not found' }, { status: 404 });
    }

    const bucket = getAvatarBucket();

    if (user.avatarFileId) {
      try {
        await bucket.delete(user.avatarFileId);
      } catch {
        // ignore missing gridfs file
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadStream = bucket.openUploadStream(`avatar-${user._id}`, {
      contentType: file.type,
    });

    await new Promise<void>((resolve, reject) => {
      uploadStream.on('error', reject);
      uploadStream.on('finish', resolve);
      uploadStream.end(buffer);
    });

    user.avatarFileId = uploadStream.id;
    user.avatarUrl = `/api/v1/users/me/avatar?v=${Date.now()}`;
    await user.save();

    return NextResponse.json({ user: publicUser(user) });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
