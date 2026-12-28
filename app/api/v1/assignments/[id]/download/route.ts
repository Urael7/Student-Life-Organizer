import { Assignment } from '@/lib/models/Assignment';
import { contentDisposition, sendFile } from '@/lib/server/files';
import { authedRoute, HttpError, requireObjectId } from '@/lib/server/http';

export const GET = authedRoute<{ id: string }>(async (_request, user, { id }) => {
  const assignment = await Assignment.findOne({ _id: requireObjectId(id), user: user.id });
  if (!assignment?.submissionFileId) throw new HttpError(404, 'Submission not found');

  return sendFile('assignmentSubmissions', assignment.submissionFileId, {
    'Content-Type': assignment.submissionMimeType || 'application/octet-stream',
    'Content-Disposition': contentDisposition(assignment.submissionOriginalName || 'submission'),
  });
});
