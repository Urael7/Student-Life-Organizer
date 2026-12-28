import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { AuthPayload, getAuthUser } from '../auth';
import { todayIn } from '../dates';
import { connectDB } from '../db';
import { seedDatabase } from '../seed';

/** Throw from a handler to answer with this status and message. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

type RouteContext<P> = { params: Promise<P> };
type Handler<P> = (request: NextRequest, params: P) => Promise<NextResponse>;
type AuthedHandler<P> = (
  request: NextRequest,
  user: AuthPayload,
  params: P
) => Promise<NextResponse>;

function toErrorResponse(error: unknown, request: NextRequest): NextResponse {
  if (error instanceof HttpError) {
    return NextResponse.json({ message: error.message }, { status: error.status });
  }
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      { message: error.issues[0]?.message ?? 'Invalid request' },
      { status: 400 }
    );
  }
  console.error(`${request.method} ${request.nextUrl.pathname} failed:`, error);
  return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
}

/** Wraps a public route: connects to the database and handles errors. */
export function publicRoute<P = Record<string, never>>(handler: Handler<P>) {
  return async (request: NextRequest, context: RouteContext<P>): Promise<NextResponse> => {
    try {
      await connectDB();
      await seedDatabase();
      return await handler(request, await context.params);
    } catch (error) {
      return toErrorResponse(error, request);
    }
  };
}

/** Wraps a route that needs a signed-in user. */
export function authedRoute<P = Record<string, never>>(handler: AuthedHandler<P>) {
  return publicRoute<P>(async (request, params) => {
    const user = await getAuthUser(request);
    if (!user) throw new HttpError(401, 'Authentication required');
    return handler(request, user, params);
  });
}

export async function readJson<T>(request: NextRequest, schema: z.ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, 'Request body must be valid JSON');
  }
  return schema.parse(body);
}

/** A malformed id can never match a document, so it is reported as not found. */
export function requireObjectId(id: string, label = 'Item'): string {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(404, `${label} not found`);
  return id;
}

/** Today's date for the caller, using the time zone the browser sent. */
export function requestToday(request: NextRequest): string {
  try {
    return todayIn(request.headers.get('x-timezone') || 'UTC');
  } catch {
    return todayIn('UTC');
  }
}
