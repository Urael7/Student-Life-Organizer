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

// POST /api/v1/assignments/[id]/submit
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  const { id } = await context.params;

  try {
    const assignment = await Assignment.findOne({ _id: id, user: auth.id });
    if (!assignment) {
      return NextResponse.json({ message: 'Assignment not found' }, { status: 404 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ message: 'No file uploaded' }, { status: 400 });
    }

    const bucket = getBucket();

    if (assignment.submissionFileId) {
      try {
        await bucket.delete(assignment.submissionFileId);
      } catch {
        // ignore missing gridfs file
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadStream = bucket.openUploadStream(file.name, {
      contentType: file.type,
    });

    await new Promise<void>((resolve, reject) => {
      uploadStream.on('error', reject);
      uploadStream.on('finish', resolve);
      uploadStream.end(buffer);
    });

    assignment.submissionFileId = uploadStream.id;
    assignment.submissionOriginalName = file.name;
    assignment.submissionMimeType = file.type;
    assignment.submissionFileSize = file.size;
    assignment.submittedAt = new Date();
    assignment.completed = true;
    assignment.status = 'Completed';
    await assignment.save();

    return NextResponse.json(assignment);
  } catch (error) {
    console.error('Assignment submit error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
