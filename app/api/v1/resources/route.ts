import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { Resource } from '@/lib/models/Resource';
import { requireAuth, isAuthError } from '@/lib/auth';

function getBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db!, {
    bucketName: 'resourceUploads',
  });
}

function normalizeTags(tags: string | string[] | undefined): string[] {
  if (!tags) return [];
  if (Array.isArray(tags)) {
    return tags.map((tag) => tag.trim()).filter(Boolean);
  }
  return String(tags).split(',').map((tag) => tag.trim()).filter(Boolean);
}

// GET /api/v1/resources
export async function GET(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const resources = await Resource.find({
      $or: [
        { user: auth.id },
        { visibility: 'public' },
      ],
    })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    return NextResponse.json(resources);
  } catch (error) {
    console.error('Resources GET error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/v1/resources
export async function POST(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const bucket = getBucket();
    const createdResources = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const uploadStream = bucket.openUploadStream(file.name, {
        contentType: file.type,
      });

      await new Promise<void>((resolve, reject) => {
        uploadStream.on('error', reject);
        uploadStream.on('finish', resolve);
        uploadStream.end(buffer);
      });

      const resource = await Resource.create({
        title: formData.get('title') as string,
        description: (formData.get('description') as string) || '',
        category: formData.get('category') as string,
        tags: normalizeTags(formData.get('tags') as string),
        visibility: (formData.get('visibility') as string) || 'public',
        courseCode: (formData.get('courseCode') as string) || '',
        user: auth.id,
        originalName: file.name,
        fileName: file.name,
        fileId: uploadStream.id,
        mimeType: file.type,
        fileSize: file.size,
        downloads: 0,
      });

      createdResources.push(resource);
    }

    return NextResponse.json({ resources: createdResources }, { status: 201 });
  } catch (error) {
    console.error('Resources POST error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
