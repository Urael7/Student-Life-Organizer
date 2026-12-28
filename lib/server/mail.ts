import nodemailer from 'nodemailer';

/** Public address of the app. Never taken from the Host header, which can be forged. */
export function appUrl(): string | null {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.APP_URL || (vercel ? `https://${vercel}` : '');
  return url.replace(/\/$/, '') || null;
}

export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM && appUrl());
}

export async function sendPasswordReset(to: string, token: string): Promise<void> {
  const link = `${appUrl()}/reset-password?token=${token}`;
  const port = Number(process.env.SMTP_PORT) || 587;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
      : undefined,
  });
  await transport.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject: 'Reset your UniMate password',
    text: `Use this link to choose a new password. It works once and expires in one hour.\n\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
  });
}
