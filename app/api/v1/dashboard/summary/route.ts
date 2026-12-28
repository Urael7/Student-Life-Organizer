import { NextResponse } from 'next/server';
import { byStartTime, weeklyClassHours } from '@/lib/classTime';
import { daysUntil, weekdayOf } from '@/lib/dates';
import { Assignment } from '@/lib/models/Assignment';
import { Exam } from '@/lib/models/Exam';
import { Notification } from '@/lib/models/Notification';
import { Schedule } from '@/lib/models/Schedule';
import { currentBudget } from '@/lib/server/budget';
import { authedRoute, requestToday } from '@/lib/server/http';
import { syncReminders } from '@/lib/server/reminders';
import { serializeExam } from '@/lib/server/serializers';
import { uniqueSubjects } from '@/lib/subjects';

const DEADLINES_SHOWN = 6;

export const GET = authedRoute(async (request, { id: user }) => {
  const today = requestToday(request);
  await syncReminders(user, today);

  const [assignments, allExams, unreadNotifications, schedule, budget] = await Promise.all([
    Assignment.find({ user }).sort({ createdAt: 1 }),
    Exam.find({ user }).sort({ createdAt: 1 }),
    Notification.countDocuments({ user, dismissed: { $ne: true }, read: false }),
    Schedule.find({ user }).sort({ createdAt: 1 }),
    currentBudget(user, today),
  ]);

  const pending = assignments.filter((assignment) => !assignment.completed);
  const exams = allExams.filter((exam) => serializeExam(exam, today).status === 'Upcoming');

  // Overdue work comes first, because the dates are sorted oldest to newest.
  const deadlines = [
    ...pending.map(({ _id, title, subject, dueDate }) => ({
      id: String(_id), kind: 'assignment', title, subject, date: dueDate,
    })),
    ...exams.map(({ _id, title, subject, date }) => ({
      id: String(_id), kind: 'exam', title, subject, date,
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  // Oldest first, so that a new subject never changes the colour of another.
  const subjects = uniqueSubjects(
    [...schedule, ...assignments, ...allExams]
      .sort((a, b) => a._id.getTimestamp().getTime() - b._id.getTimestamp().getTime())
      .map((item) => item.subject)
  );

  return NextResponse.json({
    counts: {
      assignments: assignments.length,
      completedTasks: assignments.length - pending.length,
      pendingTasks: pending.length,
      overdueTasks: pending.filter((item) => daysUntil(item.dueDate, today) < 0).length,
      activeCourses: new Set(schedule.map((item) => item.subject)).size,
      weeklyClassHours: weeklyClassHours(schedule),
      upcomingExams: exams.length,
      unreadNotifications,
    },
    classesToday: schedule.filter((item) => item.day === weekdayOf(today)).sort(byStartTime),
    deadlines: deadlines.slice(0, DEADLINES_SHOWN),
    budget,
    subjects,
  });
});
