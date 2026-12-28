import { Transaction } from '@/lib/models/Transaction';
import { collectionRoutes } from '@/lib/server/crud';
import { transactionSchema } from '@/lib/validation';

export const { GET, POST } = collectionRoutes({ model: Transaction, schema: transactionSchema });
