import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  major: string;
  year: string;
  studentId: string;
  bio: string;
  address: string;
  dateOfBirth: string;
  avatarUrl: string;
  avatarFileId: mongoose.Types.ObjectId | null;
  avatarMimeType: string;
  theme: 'light' | 'dark' | null;
  tokenVersion: number;
  resetTokenHash: string | null;
  resetTokenExpiresAt: Date | null;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, default: '' },
    major: { type: String, default: '' },
    year: { type: String, default: '' },
    studentId: { type: String, default: '' },
    bio: { type: String, default: '' },
    address: { type: String, default: '' },
    dateOfBirth: { type: String, default: '' },
    avatarUrl: { type: String, default: '/default-avatar.svg' },
    avatarFileId: { type: Schema.Types.ObjectId, default: null },
    avatarMimeType: { type: String, default: '' },
    theme: { type: String, enum: ['light', 'dark', null], default: null },
    tokenVersion: { type: Number, default: 0 },
    resetTokenHash: { type: String, default: null },
    resetTokenExpiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', userSchema);
