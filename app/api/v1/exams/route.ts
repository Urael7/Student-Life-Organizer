import { Exam } from '@/lib/models/Exam';
import { collectionRoutes } from '@/lib/server/crud';
import { serializeExam } from '@/lib/server/serializers';
import { examSchema } from '@/lib/validation';

export const { GET, POST } = collectionRoutes({ model: Exam, schema: examSchema, serialize: serializeExam });
