import { NextResponse } from 'next/server';
import { User } from '@/lib/models/User';
import { getFiles, readUploadForm, removeFile, sendFile, storeFile } from '@/lib/server/files';
import { authedRoute, HttpError } from '@/lib/server/http';
import { serializeUser } from '@/lib/server/serializers';

// SVG is left out on purpose: it can carry scripts.
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export const POST = authedRoute(async (request, { id }) => {
  const [file] = getFiles(await readUploadForm(request), 'avatar');
  if (!IMAGE_TYPES.includes(file.type)) {
    throw new HttpError(400, 'Choose a JPEG, PNG, WebP or GIF image');
  }

  const user = await User.findById(id);
  if (!user) throw new HttpError(404, 'User not found');

  const previousFileId = user.avatarFileId;
  user.avatarFileId = await storeFile('avatarUploads', file);
  user.avatarMimeType = file.type;
  user.avatarUrl = `/api/v1/users/me/avatar?v=${Date.now()}`;
  await user.save();
  await removeFile('avatarUploads', previousFileId);

  return NextResponse.json({ user: serializeUser(user) });
});

export const GET = authedRoute(async (_request, { id }) => {
  const user = await User.findById(id);
  if (!user?.avatarFileId) throw new HttpError(404, 'No avatar uploaded');

  return sendFile('avatarUploads', user.avatarFileId, {
    'Content-Type': user.avatarMimeType || 'image/jpeg',
    'Cache-Control': 'private, max-age=3600',
  });
});
