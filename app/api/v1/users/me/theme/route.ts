import { NextResponse } from 'next/server';
import { User } from '@/lib/models/User';
import { authedRoute, readJson } from '@/lib/server/http';
import { themeSchema } from '@/lib/validation';

export const PATCH = authedRoute(async (request, { id }) => {
  const { theme } = await readJson(request, themeSchema);
  await User.updateOne({ _id: id }, { theme });
  return NextResponse.json({ theme });
});
