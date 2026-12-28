import { NextResponse } from 'next/server';
import { IResource, Resource } from '@/lib/models/Resource';
import { getFiles, readUploadForm, removeFile, storeFile } from '@/lib/server/files';
import { authedRoute } from '@/lib/server/http';
import { visibleResources } from '@/lib/server/resourceAccess';
import { resourceSchema } from '@/lib/validation';

export const GET = authedRoute(async (_request, user) => {
  const resources = await Resource.find(await visibleResources(user.id))
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  return NextResponse.json(resources);
});

export const POST = authedRoute(async (request, user) => {
  const form = await readUploadForm(request);
  const value = (name: string) => form.get(name)?.toString() || undefined;
  const details = resourceSchema.parse({
    title: value('title') ?? '',
    description: value('description'),
    category: value('category') ?? '',
    tags: value('tags')?.split(',').map((tag) => tag.trim()).filter(Boolean),
    visibility: value('visibility'),
    courseCode: value('courseCode'),
  });

  const resources: IResource[] = [];
  for (const file of getFiles(form, 'files')) {
    const fileId = await storeFile('resourceUploads', file);
    try {
      resources.push(
        await Resource.create({
          ...details,
          user: user.id,
          originalName: file.name,
          fileName: file.name,
          fileId,
          mimeType: file.type,
          fileSize: file.size,
        })
      );
    } catch (error) {
      await removeFile('resourceUploads', fileId);
      throw error;
    }
  }

  return NextResponse.json({ resources }, { status: 201 });
});
