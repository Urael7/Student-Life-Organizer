import { NextRequest, NextResponse } from 'next/server';
import type { Model } from 'mongoose';
import { z } from 'zod';
import { authedRoute, HttpError, readJson, requestToday, requireObjectId } from './http';

interface CrudOptions<T> {
  model: Model<T>;
  schema: z.ZodObject;
  /** Shapes a document for the response, given the caller's current date. */
  serialize?: (item: T, today: string) => unknown;
}

const send = <T>(options: CrudOptions<T>, request: NextRequest, item: T, status = 200) =>
  NextResponse.json(options.serialize?.(item, requestToday(request)) ?? item, { status });

/** `GET` (list) and `POST` (create) handlers for records owned by one user. */
export function collectionRoutes<T>(options: CrudOptions<T>) {
  return {
    GET: authedRoute(async (request, user) => {
      const today = requestToday(request);
      const items = await options.model.find({ user: user.id }).sort({ createdAt: -1 });
      return NextResponse.json(
        items.map((item) => options.serialize?.(item as T, today) ?? item)
      );
    }),
    POST: authedRoute(async (request, user) => {
      const values = await readJson(request, options.schema);
      const item = new options.model({ ...values, user: user.id });
      await item.save();
      return send(options, request, item as T, 201);
    }),
  };
}

/** `GET`, `PATCH` and `DELETE` handlers for one record owned by one user. */
export function itemRoutes<T>(
  options: CrudOptions<T> & { onDelete?: (item: T) => Promise<void> }
) {
  const partial = options.schema.partial();
  const filter = (id: string, userId: string) => ({ _id: requireObjectId(id), user: userId });

  return {
    GET: authedRoute<{ id: string }>(async (request, user, { id }) => {
      const item = await options.model.findOne(filter(id, user.id));
      if (!item) throw new HttpError(404, 'Item not found');
      return send(options, request, item as T);
    }),
    PATCH: authedRoute<{ id: string }>(async (request, user, { id }) => {
      const values = await readJson(request, partial);
      const item = await options.model.findOneAndUpdate(
        filter(id, user.id),
        { $set: values as object },
        { returnDocument: 'after', runValidators: true }
      );
      if (!item) throw new HttpError(404, 'Item not found');
      return send(options, request, item as T);
    }),
    DELETE: authedRoute<{ id: string }>(async (_request, user, { id }) => {
      const item = await options.model.findOneAndDelete(filter(id, user.id));
      if (!item) throw new HttpError(404, 'Item not found');
      await options.onDelete?.(item as T);
      return new NextResponse(null, { status: 204 });
    }),
  };
}
