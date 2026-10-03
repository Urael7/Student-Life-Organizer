import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExam extends Document {
  user: mongoose.Types.ObjectId;
  subject: string;
  title: string;
  date: string;
  time: string;
  location: string;
  duration: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
  priority: 'High' | 'Medium' | 'Low';
}

const examSchema = new Schema<IExam>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    location: { type: String, required: true },
    duration: { type: String, required: true },
    status: { type: String, enum: ['Upcoming', 'Completed', 'Cancelled'], default: 'Upcoming' },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
  },
  { timestamps: true }
);

export const Exam: Model<IExam> =
  mongoose.models.Exam || mongoose.model<IExam>('Exam', examSchema);
