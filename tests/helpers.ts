import { NextRequest, NextResponse } from 'next/server';
import { POST as signup } from '@/app/api/v1/auth/signup/route';

type Route<P> = (request: NextRequest, context: { params: Promise<P> }) => Promise<NextResponse>;

interface CallOptions {
  body?: unknown;
  cookie?: string;
  params?: Record<string, string>;
  query?: string;
  headers?: Record<string, string>;
}

/** Calls a route handler the way Next.js would. */
export async function call<P>(route: Route<P>, options: CallOptions = {}) {
  const { body, cookie, params = {}, query = '', headers = {} } = options;
  const isForm = body instanceof FormData;
  const request = new NextRequest(`http://localhost/api${query}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(cookie ? { cookie } : {}), ...headers },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
  return route(request, { params: Promise.resolve(params as P) });
}

export function sessionCookie(response: NextResponse): string {
  return `authToken=${response.cookies.get('authToken')?.value}`;
}

let count = 0;

/** Signs up a new user and returns the session cookie. */
export async function newUser(name = 'Student') {
  count += 1;
  const email = `user${count}-${Date.now()}@test.dev`;
  const response = await call(signup, {
    body: { name, email, password: 'passw0rd1' },
    headers: { 'x-forwarded-for': `10.0.0.${count}` },
  });
  if (response.status !== 201) throw new Error(`Signup failed: ${await response.text()}`);
  return { email, cookie: sessionCookie(response) };
}
