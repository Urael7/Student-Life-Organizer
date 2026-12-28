import { NextRequest, NextResponse } from 'next/server';
import jwt, { SignOptions } from 'jsonwebtoken';
import { IUser, User } from './models/User';

const COOKIE_NAME = 'authToken';
const REMEMBER_SECONDS = 30 * 24 * 60 * 60;
const PLACEHOLDER_SECRETS = [
  'replace-me-with-a-long-random-secret-key-for-jwt-signing',
  'your-secure-random-secret-key-here',
];

export interface AuthPayload {
  id: string;
  email: string;
  name: string;
}

interface TokenPayload extends AuthPayload {
  /** Must match the user's tokenVersion; raised to sign out every session. */
  version?: number;
}

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  if (process.env.NODE_ENV === 'production' && PLACEHOLDER_SECRETS.includes(secret)) {
    throw new Error('JWT_SECRET is still the example value. Generate a random one.');
  }
  return secret;
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE
      ? process.env.COOKIE_SECURE === 'true'
      : process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  };
}

/** Signs the user in. Without `remember` the cookie ends with the browser session. */
export function setSession(response: NextResponse, user: IUser, remember: boolean): NextResponse {
  const payload: TokenPayload = {
    id: String(user._id),
    email: user.email,
    name: user.name,
    version: user.tokenVersion ?? 0,
  };
  const expiresIn = remember
    ? REMEMBER_SECONDS
    : ((process.env.JWT_EXPIRES_IN || '7d') as SignOptions['expiresIn']);
  const token = jwt.sign(payload, jwtSecret(), { expiresIn });
  response.cookies.set(COOKIE_NAME, token, {
    ...cookieOptions(),
    ...(remember ? { maxAge: REMEMBER_SECONDS } : {}),
  });
  return response;
}

export function clearSession(response: NextResponse): NextResponse {
  response.cookies.set(COOKIE_NAME, '', { ...cookieOptions(), maxAge: 0 });
  return response;
}

/** The signed-in user from the bearer token or session cookie, or null. */
export async function getAuthUser(request: NextRequest): Promise<AuthPayload | null> {
  const header = request.headers.get('authorization');
  const token = header?.startsWith('Bearer ')
    ? header.slice(7)
    : request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const secret = jwtSecret();
  let payload: TokenPayload;
  try {
    payload = jwt.verify(token, secret) as TokenPayload;
  } catch {
    return null;
  }

  const user = await User.findById(payload.id).select('name email tokenVersion');
  if (!user || (user.tokenVersion ?? 0) !== (payload.version ?? 0)) return null;
  return { id: String(user._id), email: user.email, name: user.name };
}
