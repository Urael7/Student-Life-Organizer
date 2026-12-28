import { NextResponse } from 'next/server';
import { User } from '@/lib/models/User';
import { authedRoute, HttpError, readJson } from '@/lib/server/http';
import { serializeUser } from '@/lib/server/serializers';
import { profileSchema } from '@/lib/validation';

export const GET = authedRoute(async (_request, { id }) => {
  const user = await User.findById(id);
  if (!user) throw new HttpError(404, 'User not found');
  return NextResponse.json({ user: serializeUser(user) });
});

export const PATCH = authedRoute(async (request, { id }) => {
  const updates = await readJson(request, profileSchema);
  if (updates.email && (await User.exists({ email: updates.email, _id: { $ne: id } }))) {
    throw new HttpError(409, 'Email already exists');
  }

  const user = await User.findByIdAndUpdate(
    id,
    { $set: updates },
    { returnDocument: 'after', runValidators: true }
  );
  if (!user) throw new HttpError(404, 'User not found');
  return NextResponse.json({ user: serializeUser(user) });
});
