import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { Assignment } from '@/lib/models/Assignment';
import { requireAuth, isAuthError } from '@/lib/auth';

function getBucket() {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db!, {
    bucketName: 'assignmentSubmissions',
  });
}

// GET /api/v1/assignments/[id]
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
    const item = await Assignment.findOne({ _id: id, user: auth.id });
    if (!item) {
      return NextResponse.json({ message: 'Assignment not found' }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (error) {
    console.error('Assignment GET error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/v1/assignments/[id]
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
    const item = await Assignment.findOneAndUpdate(
      { _id: id, user: auth.id },
      body,
      { new: true }
    );

    if (!item) {
      return NextResponse.json({ message: 'Assignment not found' }, { status: 404 });
    }

    return NextResponse.json(item);
  } catch (error) {
    console.error('Assignment PATCH error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/v1/assignments/[id]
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
    const item = await Assignment.findOneAndDelete({ _id: id, user: auth.id });
    if (!item) {
      return NextResponse.json({ message: 'Assignment not found' }, { status: 404 });
    }

    if (item.submissionFileId) {
      try {
        await getBucket().delete(item.submissionFileId);
      } catch {
        // ignore missing gridfs file
      }
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Assignment DELETE error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
