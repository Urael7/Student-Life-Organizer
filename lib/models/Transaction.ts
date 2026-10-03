import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ITransaction extends Document {
  user: mongoose.Types.ObjectId;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  paymentMethod: string;
  reference: string;
}

const transactionSchema = new Schema<ITransaction>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    description: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    category: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    status: { type: String, enum: ['completed', 'pending', 'failed'], default: 'completed' },
    paymentMethod: { type: String, default: '' },
    reference: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Transaction: Model<ITransaction> =
  mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', transactionSchema);
