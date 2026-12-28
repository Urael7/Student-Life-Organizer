/** Settings shared by the browser and the server. */

/** Demo mode seeds a sample account whose password is public. Off by default. */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
export const DEMO_EMAIL = 'student@example.com';
export const DEMO_PASSWORD = 'Password123!';

/** Vercel rejects request bodies above 4.5 MB, so the default stays below that. */
export const MAX_UPLOAD_MB = Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_MB) || 4;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const PASSWORD_HINT = 'At least 8 characters, with a letter and a number';
