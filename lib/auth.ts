import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

export interface AuthPayload {
  id: string;
  email: string;
  name: string;
}

/**
 * Extract and verify the JWT from the request.
 * Checks Authorization header first, then falls back to the authToken cookie.
 * Returns the decoded payload or null if invalid/missing.
 */
export async function getAuthUser(request: NextRequest): Promise<AuthPayload | null> {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not set');
  }

  // Try Authorization header first
  const authHeader = request.headers.get('authorization');
  let token: string | null = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7);
  }

  // Fall back to cookie
  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get('authToken')?.value ?? null;
  }

  if (!token) {
    return null;
  }

  try {
    const payload = jwt.verify(token, secret) as AuthPayload;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Require authentication. Returns the user payload or a 401 NextResponse.
 */
export async function requireAuth(
  request: NextRequest
): Promise<AuthPayload | NextResponse> {
  const user = await getAuthUser(request);

  if (!user) {
    return NextResponse.json(
      { message: 'Authentication required' },
      { status: 401 }
    );
  }

  return user;
}

/**
 * Type guard: check if the result of requireAuth is a NextResponse (error).
 */
export function isAuthError(
  result: AuthPayload | NextResponse
): result is NextResponse {
  return result instanceof NextResponse;
}
