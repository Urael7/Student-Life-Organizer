import { Transaction } from '@/lib/models/Transaction';
import { itemRoutes } from '@/lib/server/crud';
import { transactionSchema } from '@/lib/validation';

export const { GET, PATCH, DELETE } = itemRoutes({ model: Transaction, schema: transactionSchema });
