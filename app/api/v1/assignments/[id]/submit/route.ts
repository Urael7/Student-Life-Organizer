import { NextResponse } from 'next/server';
import { Assignment } from '@/lib/models/Assignment';
import { getFiles, readUploadForm, removeFile, storeFile } from '@/lib/server/files';
import { authedRoute, HttpError, requestToday, requireObjectId } from '@/lib/server/http';
import { serializeAssignment } from '@/lib/server/serializers';

export const POST = authedRoute<{ id: string }>(async (request, user, { id }) => {
  const assignment = await Assignment.findOne({ _id: requireObjectId(id), user: user.id });
  if (!assignment) throw new HttpError(404, 'Assignment not found');

  const [file] = getFiles(await readUploadForm(request), 'file');
  const previousFileId = assignment.submissionFileId;

  assignment.submissionFileId = await storeFile('assignmentSubmissions', file);
  assignment.submissionOriginalName = file.name;
  assignment.submissionMimeType = file.type;
  assignment.submissionFileSize = file.size;
  assignment.submittedAt = new Date();
  assignment.completed = true;
  await assignment.save();

  // Only once the new file is safely recorded.
  await removeFile('assignmentSubmissions', previousFileId);

  return NextResponse.json(serializeAssignment(assignment, requestToday(request)));
});
