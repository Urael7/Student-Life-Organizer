import { Schedule } from '@/lib/models/Schedule';
import { itemRoutes } from '@/lib/server/crud';
import { scheduleSchema } from '@/lib/validation';

export const { GET, PATCH, DELETE } = itemRoutes({ model: Schedule, schema: scheduleSchema });
