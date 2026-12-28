import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { setSession } from '@/lib/auth';
import { DEMO_EMAIL, DEMO_MODE } from '@/lib/config';
import { User } from '@/lib/models/User';
import { HttpError, publicRoute, readJson } from '@/lib/server/http';
import { clientIp, rateLimit } from '@/lib/server/rateLimit';
import { serializeUser } from '@/lib/server/serializers';
import { loginSchema } from '@/lib/validation';

// Compared against when no account matches, so both cases take the same time.
const UNUSED_HASH = bcrypt.hashSync('no account has this password', 10);

export const POST = publicRoute(async (request) => {
  const { email, password, remember } = await readJson(request, loginSchema);
  const ip = clientIp(request);
  await rateLimit(`login:${ip}`, 60, 15);
  await rateLimit(`login:${ip}:${email}`, 10, 15);

  const user = await User.findOne({ email });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? UNUSED_HASH);
  // The demo password is public, so that account only works in demo mode.
  const isBlockedDemo = email === DEMO_EMAIL && !DEMO_MODE;
  if (!user || !matches || isBlockedDemo) throw new HttpError(401, 'Invalid credentials');

  return setSession(NextResponse.json({ user: serializeUser(user) }), user, remember);
});
