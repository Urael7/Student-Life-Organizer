import { createHash } from 'crypto';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { User } from '@/lib/models/User';
import { HttpError, publicRoute, readJson } from '@/lib/server/http';
import { clientIp, rateLimit } from '@/lib/server/rateLimit';
import { resetPasswordSchema } from '@/lib/validation';

export const POST = publicRoute(async (request) => {
  const { token, password } = await readJson(request, resetPasswordSchema);
  await rateLimit(`reset:${clientIp(request)}`, 20, 60);

  const user = await User.findOneAndUpdate(
    {
      resetTokenHash: createHash('sha256').update(token).digest('hex'),
      resetTokenExpiresAt: { $gt: new Date() },
    },
    {
      $set: {
        passwordHash: await bcrypt.hash(password, 10),
        resetTokenHash: null,
        resetTokenExpiresAt: null,
      },
      // Signs out every existing session.
      $inc: { tokenVersion: 1 },
    }
  );
  if (!user) throw new HttpError(400, 'This reset link is invalid or has expired.');

  return NextResponse.json({ message: 'Password updated. You can log in now.' });
});
