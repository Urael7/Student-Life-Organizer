import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBudget extends Document {
  user: mongoose.Types.ObjectId;
  /** Monthly spending limit. The amount used comes from transactions. */
  limit: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    limit: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Budget: Model<IBudget> =
  mongoose.models.Budget || mongoose.model<IBudget>('Budget', budgetSchema);
