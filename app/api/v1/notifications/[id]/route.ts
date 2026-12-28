import { NextResponse } from 'next/server';
import { Notification } from '@/lib/models/Notification';
import { authedRoute, HttpError, readJson, requireObjectId } from '@/lib/server/http';
import { notificationUpdateSchema } from '@/lib/validation';

type Params = { id: string };

export const PATCH = authedRoute<Params>(async (request, user, { id }) => {
  const { read } = await readJson(request, notificationUpdateSchema);
  const item = await Notification.findOneAndUpdate(
    { _id: requireObjectId(id, 'Notification'), user: user.id },
    { read },
    { returnDocument: 'after' }
  );
  if (!item) throw new HttpError(404, 'Notification not found');
  return NextResponse.json(item);
});

/** Hides the notification. The record stays so the reminder is not created again. */
export const DELETE = authedRoute<Params>(async (_request, user, { id }) => {
  const item = await Notification.findOneAndUpdate(
    { _id: requireObjectId(id, 'Notification'), user: user.id },
    { dismissed: true, read: true }
  );
  if (!item) throw new HttpError(404, 'Notification not found');
  return new NextResponse(null, { status: 204 });
});
