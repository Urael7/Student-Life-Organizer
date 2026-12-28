import { createHash, randomBytes } from 'crypto';
import { after, NextResponse } from 'next/server';
import { User } from '@/lib/models/User';
import { HttpError, publicRoute, readJson } from '@/lib/server/http';
import { isMailConfigured, sendPasswordReset } from '@/lib/server/mail';
import { clientIp, rateLimit } from '@/lib/server/rateLimit';
import { forgotPasswordSchema } from '@/lib/validation';

const RESET_LIFETIME_MS = 60 * 60 * 1000;

export const POST = publicRoute(async (request) => {
  const { email } = await readJson(request, forgotPasswordSchema);
  if (!isMailConfigured()) {
    throw new HttpError(503, 'Password reset by email is not available yet.');
  }
  await rateLimit(`forgot:${clientIp(request)}`, 20, 60);
  await rateLimit(`forgot:${email}`, 3, 60);

  // Runs after the response, so timing does not reveal whether the account exists.
  after(async () => {
    try {
      const token = randomBytes(32).toString('hex');
      const user = await User.findOneAndUpdate(
        { email },
        {
          resetTokenHash: createHash('sha256').update(token).digest('hex'),
          resetTokenExpiresAt: new Date(Date.now() + RESET_LIFETIME_MS),
        }
      );
      if (user) await sendPasswordReset(user.email, token);
    } catch (error) {
      console.error('Password reset email failed:', error);
    }
  });

  return NextResponse.json({
    message: 'If an account uses that email, a reset link is on its way.',
  });
});
