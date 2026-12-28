import { Exam } from '@/lib/models/Exam';
import { itemRoutes } from '@/lib/server/crud';
import { serializeExam } from '@/lib/server/serializers';
import { examSchema } from '@/lib/validation';

export const { GET, PATCH, DELETE } = itemRoutes({ model: Exam, schema: examSchema, serialize: serializeExam });
