import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAssignment extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed' | 'Overdue';
  completed: boolean;
  submissionFileId: mongoose.Types.ObjectId | null;
  submissionOriginalName: string;
  submissionMimeType: string;
  submissionFileSize: number;
  submittedAt: Date | null;
}

const assignmentSchema = new Schema<IAssignment>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    dueDate: { type: String, required: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    status: { type: String, enum: ['Pending', 'Completed', 'Overdue'], default: 'Pending' },
    completed: { type: Boolean, default: false },
    submissionFileId: { type: Schema.Types.ObjectId, default: null },
    submissionOriginalName: { type: String, default: '' },
    submissionMimeType: { type: String, default: '' },
    submissionFileSize: { type: Number, default: 0 },
    submittedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Assignment: Model<IAssignment> =
  mongoose.models.Assignment || mongoose.model<IAssignment>('Assignment', assignmentSchema);
