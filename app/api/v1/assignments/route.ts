import { Assignment } from '@/lib/models/Assignment';
import { collectionRoutes } from '@/lib/server/crud';
import { serializeAssignment } from '@/lib/server/serializers';
import { assignmentSchema } from '@/lib/validation';

export const { GET, POST } = collectionRoutes({
  model: Assignment,
  schema: assignmentSchema,
  serialize: serializeAssignment,
});
