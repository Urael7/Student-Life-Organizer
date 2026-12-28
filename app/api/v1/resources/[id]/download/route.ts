import { Resource } from '@/lib/models/Resource';
import { contentDisposition, sendFile } from '@/lib/server/files';
import { authedRoute, HttpError, requireObjectId } from '@/lib/server/http';
import { visibleResources } from '@/lib/server/resourceAccess';

export const GET = authedRoute<{ id: string }>(async (_request, user, { id }) => {
  const resource = await Resource.findOne({
    _id: requireObjectId(id, 'File'),
    ...(await visibleResources(user.id)),
  });
  if (!resource?.fileId) throw new HttpError(404, 'File not found');

  const response = await sendFile('resourceUploads', resource.fileId, {
    'Content-Type': resource.mimeType || 'application/octet-stream',
    'Content-Disposition': contentDisposition(resource.originalName || 'download'),
  });
  await Resource.updateOne({ _id: resource._id }, { $inc: { downloads: 1 } });
  return response;
});
