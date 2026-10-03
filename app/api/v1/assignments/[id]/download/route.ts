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

// GET /api/v1/assignments/[id]/download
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
    const assignment = await Assignment.findOne({ _id: id, user: auth.id });
    if (!assignment || !assignment.submissionFileId) {
      return NextResponse.json({ message: 'Submission not found' }, { status: 404 });
    }

    const bucket = getBucket();
    const chunks: Buffer[] = [];
    const downloadStream = bucket.openDownloadStream(assignment.submissionFileId);

    await new Promise<void>((resolve, reject) => {
      downloadStream.on('data', (chunk: Buffer) => chunks.push(chunk));
      downloadStream.on('end', resolve);
      downloadStream.on('error', reject);
    });

    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': assignment.submissionMimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${assignment.submissionOriginalName || 'submission'}"`,
      },
    });
  } catch (error) {
    console.error('Assignment download error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
