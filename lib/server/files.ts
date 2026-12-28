import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from '../config';
import { HttpError } from './http';

export type Bucket = 'assignmentSubmissions' | 'resourceUploads' | 'avatarUploads';

const TOO_LARGE = `Uploads are limited to ${MAX_UPLOAD_MB} MB`;
/** Room for the multipart boundaries and text fields around the files. */
const FORM_OVERHEAD_BYTES = 64 * 1024;

function getBucket(bucketName: Bucket) {
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db!, { bucketName });
}

export async function readUploadForm(request: NextRequest): Promise<FormData> {
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_UPLOAD_BYTES + FORM_OVERHEAD_BYTES) throw new HttpError(413, TOO_LARGE);
  try {
    return await request.formData();
  } catch {
    throw new HttpError(400, 'Request must be a file upload');
  }
}

/** Non-empty files under `field`, checked against the total size limit. */
export function getFiles(form: FormData, field: string): File[] {
  const files = form
    .getAll(field)
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
  if (files.length === 0) throw new HttpError(400, 'Choose a file to upload');
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_UPLOAD_BYTES) {
    throw new HttpError(413, TOO_LARGE);
  }
  return files;
}

export async function storeFile(bucket: Bucket, file: File): Promise<mongoose.Types.ObjectId> {
  const stream = getBucket(bucket).openUploadStream(file.name, {
    metadata: { contentType: file.type },
  });
  const buffer = Buffer.from(await file.arrayBuffer());
  await new Promise<void>((resolve, reject) => {
    stream.on('error', reject);
    stream.on('finish', () => resolve());
    stream.end(buffer);
  });
  return stream.id;
}

/** Deletes a stored file. A file that is already gone is not an error. */
export async function removeFile(bucket: Bucket, id: mongoose.Types.ObjectId | null) {
  if (!id) return;
  try {
    await getBucket(bucket).delete(id);
  } catch (error) {
    console.warn(`Could not delete file ${id} from ${bucket}:`, error);
  }
}

/**
 * Header values may only hold Latin-1, so a name such as `ማስታወሻ.pdf` needs an
 * ASCII fallback plus the UTF-8 form from RFC 6266.
 */
export function contentDisposition(filename: string): string {
  const fallback = filename.replace(/[^\x20-\x7e]|["\\]/g, '_');
  const encoded = encodeURIComponent(filename.toWellFormed()).replace(
    /['()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `attachment; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}

export async function sendFile(
  bucket: Bucket,
  id: mongoose.Types.ObjectId,
  headers: Record<string, string>
): Promise<NextResponse> {
  const chunks: Buffer[] = [];
  try {
    for await (const chunk of getBucket(bucket).openDownloadStream(id)) chunks.push(chunk);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('FileNotFound')) {
      throw new HttpError(404, 'File not found');
    }
    throw error;
  }
  return new NextResponse(new Uint8Array(Buffer.concat(chunks)), { headers });
}
