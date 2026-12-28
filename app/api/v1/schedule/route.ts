import { Schedule } from '@/lib/models/Schedule';
import { collectionRoutes } from '@/lib/server/crud';
import { scheduleSchema } from '@/lib/validation';

export const { GET, POST } = collectionRoutes({ model: Schedule, schema: scheduleSchema });
