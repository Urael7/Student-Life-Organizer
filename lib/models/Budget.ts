import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBudget extends Document {
  user: mongoose.Types.ObjectId;
  month: string;
  used: number;
  limit: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    month: { type: String, default: 'Current Month' },
    used: { type: Number, default: 0 },
    limit: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Budget: Model<IBudget> =
  mongoose.models.Budget || mongoose.model<IBudget>('Budget', budgetSchema);
