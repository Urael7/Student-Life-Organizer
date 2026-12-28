import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { setSession } from '@/lib/auth';
import { DEMO_EMAIL } from '@/lib/config';
import { User } from '@/lib/models/User';
import { HttpError, publicRoute, readJson } from '@/lib/server/http';
import { clientIp, rateLimit } from '@/lib/server/rateLimit';
import { serializeUser } from '@/lib/server/serializers';
import { signupSchema } from '@/lib/validation';

export const POST = publicRoute(async (request) => {
  const { password, ...profile } = await readJson(request, signupSchema);
  await rateLimit(`signup:${clientIp(request)}`, 20, 60);

  if (profile.email === DEMO_EMAIL || (await User.exists({ email: profile.email }))) {
    throw new HttpError(409, 'Email already exists');
  }

  const user = await User.create({ ...profile, passwordHash: await bcrypt.hash(password, 10) });
  return setSession(
    NextResponse.json({ user: serializeUser(user) }, { status: 201 }),
    user,
    false
  );
});
