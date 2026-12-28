import { NextRequest } from 'next/server';
import mongoose, { Model, Schema } from 'mongoose';
import { HttpError } from './http';

interface IRateLimit {
  _id: string;
  count: number;
  expiresAt: Date;
}

// Kept in MongoDB because serverless instances do not share memory.
const rateLimitSchema = new Schema<IRateLimit>({
  _id: { type: String, required: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
});

const RateLimit: Model<IRateLimit> =
  mongoose.models.RateLimit || mongoose.model<IRateLimit>('RateLimit', rateLimitSchema);

export function clientIp(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
}

/** Counts one attempt for `key` and answers 429 once `max` is passed. */
export async function rateLimit(key: string, max: number, windowMinutes: number): Promise<void> {
  const windowMs = windowMinutes * 60_000;
  const window = Math.floor(Date.now() / windowMs);
  const update = () =>
    RateLimit.findOneAndUpdate(
      { _id: `${key}:${window}` },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowMs) } },
      { returnDocument: 'after', upsert: true }
    );
  // Two first attempts at once can both try to insert; the loser just retries.
  const entry = await update().catch((error) => {
    if (error?.code === 11000) return update();
    throw error;
  });
  if (entry && entry.count > max) {
    throw new HttpError(429, 'Too many attempts. Please wait a few minutes and try again.');
  }
}
