import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IResource extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: string;
  tags: string[];
  visibility: 'public' | 'private' | 'course';
  courseCode: string;
  originalName: string;
  fileName: string;
  fileId: mongoose.Types.ObjectId | null;
  mimeType: string;
  fileSize: number;
  downloads: number;
}

const resourceSchema = new Schema<IResource>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    visibility: { type: String, enum: ['public', 'private', 'course'], default: 'public' },
    courseCode: { type: String, default: '' },
    originalName: { type: String, default: '' },
    fileName: { type: String, default: '' },
    fileId: { type: Schema.Types.ObjectId, default: null },
    mimeType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Resource: Model<IResource> =
  mongoose.models.Resource || mongoose.model<IResource>('Resource', resourceSchema);
