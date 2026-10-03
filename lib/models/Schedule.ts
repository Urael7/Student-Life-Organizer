import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISchedule extends Document {
  user: mongoose.Types.ObjectId;
  day: string;
  time: string;
  subject: string;
  room: string;
  professor: string;
  color: string;
}

const scheduleSchema = new Schema<ISchedule>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    day: { type: String, required: true, trim: true },
    time: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    room: { type: String, required: true, trim: true },
    professor: { type: String, required: true, trim: true },
    color: { type: String, default: 'bg-blue-200 border-blue-500' },
  },
  { timestamps: true }
);

export const Schedule: Model<ISchedule> =
  mongoose.models.Schedule || mongoose.model<ISchedule>('Schedule', scheduleSchema);
