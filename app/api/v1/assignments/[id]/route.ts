import { Assignment } from '@/lib/models/Assignment';
import { itemRoutes } from '@/lib/server/crud';
import { removeFile } from '@/lib/server/files';
import { serializeAssignment } from '@/lib/server/serializers';
import { assignmentSchema } from '@/lib/validation';

export const { GET, PATCH, DELETE } = itemRoutes({
  model: Assignment,
  schema: assignmentSchema,
  serialize: serializeAssignment,
  onDelete: (item) => removeFile('assignmentSubmissions', item.submissionFileId),
});
