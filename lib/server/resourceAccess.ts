import { Schedule } from '../models/Schedule';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Matches the resources a user may see: their own, public ones, and course-only
 * ones for a course on their class schedule.
 */
export async function visibleResources(userId: string) {
  const subjects = await Schedule.distinct('subject', { user: userId });
  const courses = subjects.map((subject) => new RegExp(`^${escapeRegExp(subject)}$`, 'i'));
  return {
    $or: [
      { user: userId },
      { visibility: 'public' as const },
      { visibility: 'course' as const, courseCode: { $in: courses } },
    ],
  };
}
