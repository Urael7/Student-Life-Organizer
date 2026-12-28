import { NextResponse } from 'next/server';
import { Resource } from '@/lib/models/Resource';
import { removeFile } from '@/lib/server/files';
import { authedRoute, HttpError, readJson, requireObjectId } from '@/lib/server/http';
import { resourceUpdateSchema } from '@/lib/validation';

type Params = { id: string };

export const PATCH = authedRoute<Params>(async (request, user, { id }) => {
  const updates = await readJson(request, resourceUpdateSchema);
  const resource = await Resource.findOne({
    _id: requireObjectId(id, 'Resource'),
    user: user.id,
  });
  if (!resource) throw new HttpError(404, 'Resource not found');

  resource.set(updates);
  if (resource.visibility === 'course' && !resource.courseCode) {
    throw new HttpError(400, 'Enter the course for a course-only resource');
  }
  await resource.save();
  return NextResponse.json(resource);
});

export const DELETE = authedRoute<Params>(async (_request, user, { id }) => {
  const resource = await Resource.findOneAndDelete({
    _id: requireObjectId(id, 'Resource'),
    user: user.id,
  });
  if (!resource) throw new HttpError(404, 'Resource not found');
  await removeFile('resourceUploads', resource.fileId);
  return new NextResponse(null, { status: 204 });
});
