import { NextResponse } from 'next/server';
import { Notification } from '@/lib/models/Notification';
import { authedRoute, requestToday } from '@/lib/server/http';
import { syncReminders } from '@/lib/server/reminders';

export const GET = authedRoute(async (request, user) => {
  await syncReminders(user.id, requestToday(request));
  const items = await Notification.find({ user: user.id, dismissed: { $ne: true } }).sort({
    createdAt: -1,
  });
  return NextResponse.json(items);
});

/** Marks every notification as read. */
export const PATCH = authedRoute(async (_request, user) => {
  await Notification.updateMany({ user: user.id, read: false }, { read: true });
  return new NextResponse(null, { status: 204 });
});
