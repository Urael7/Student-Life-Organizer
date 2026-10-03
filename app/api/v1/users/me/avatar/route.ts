import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { User } from '@/lib/models/User';
import { requireAuth, isAuthError } from '@/lib/auth';

function getAvatarBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db!, {
    bucketName: 'avatarUploads',
  });
}

// POST /api/v1/users/me/avatar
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

    return NextResponse.json({
      user: {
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
      },
    });
  } catch (error) {
    console.error('Avatar upload error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/v1/users/me/avatar
export async function GET(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const user = await User.findById(auth.id);
    if (!user || !user.avatarFileId) {
      return NextResponse.json({ message: 'No avatar uploaded' }, { status: 404 });
    }

    const bucket = getAvatarBucket();
    const chunks: Buffer[] = [];

    const downloadStream = bucket.openDownloadStream(user.avatarFileId);

    await new Promise<void>((resolve, reject) => {
      downloadStream.on('data', (chunk: Buffer) => chunks.push(chunk));
      downloadStream.on('end', resolve);
      downloadStream.on('error', reject);
    });

    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Avatar download error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
