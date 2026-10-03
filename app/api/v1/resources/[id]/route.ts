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

// PATCH /api/v1/resources/[id]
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
    const resource = await Resource.findOneAndUpdate(
      { _id: id, user: auth.id },
      body,
      { new: true }
    );

    if (!resource) {
      return NextResponse.json({ message: 'Resource not found' }, { status: 404 });
    }

    return NextResponse.json(resource);
  } catch (error) {
    console.error('Resource PATCH error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/v1/resources/[id]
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
    const resource = await Resource.findOneAndDelete({ _id: id, user: auth.id });

    if (!resource) {
      return NextResponse.json({ message: 'Resource not found' }, { status: 404 });
    }

    if (resource.fileId) {
      await getBucket().delete(resource.fileId);
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Resource DELETE error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
