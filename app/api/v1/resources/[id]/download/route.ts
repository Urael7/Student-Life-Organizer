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

// GET /api/v1/resources/[id]/download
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
    const resource = await Resource.findOne({
      _id: id,
      $or: [
        { user: auth.id },
        { visibility: 'public' },
      ],
    });

    if (!resource || !resource.fileId) {
      return NextResponse.json({ message: 'File not found' }, { status: 404 });
    }

    resource.downloads = Number(resource.downloads || 0) + 1;
    await resource.save();

    const bucket = getBucket();
    const chunks: Buffer[] = [];
    const downloadStream = bucket.openDownloadStream(resource.fileId);

    await new Promise<void>((resolve, reject) => {
      downloadStream.on('data', (chunk: Buffer) => chunks.push(chunk));
      downloadStream.on('end', resolve);
      downloadStream.on('error', reject);
    });

    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': resource.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${resource.originalName || resource.fileName}"`,
      },
    });
  } catch (error) {
    console.error('Resource download error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
