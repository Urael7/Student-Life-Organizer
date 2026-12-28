import { NextResponse } from 'next/server';
import { weeklyClassHours } from '@/lib/classTime';
import { sumOf } from '@/lib/finance';
import { Assignment } from '@/lib/models/Assignment';
import { Exam } from '@/lib/models/Exam';
import { Notification } from '@/lib/models/Notification';
import { Resource } from '@/lib/models/Resource';
import { Schedule } from '@/lib/models/Schedule';
import { Transaction } from '@/lib/models/Transaction';
import { authedRoute, requestToday } from '@/lib/server/http';
import { syncReminders } from '@/lib/server/reminders';
import { serializeAssignment, serializeExam } from '@/lib/server/serializers';

export const GET = authedRoute(async (request, { id: user }) => {
  const today = requestToday(request);
  await syncReminders(user, today);

  const [assignments, exams, notifications, resources, transactions, schedule] =
    await Promise.all([
      Assignment.find({ user }).sort({ updatedAt: -1 }),
      Exam.find({ user }),
      Notification.find({ user, dismissed: { $ne: true } }).sort({ createdAt: -1 }),
      Resource.countDocuments({ user }),
      Transaction.find({ user }),
      Schedule.find({ user }),
    ]);

  const completedTasks = assignments.filter((assignment) => assignment.completed).length;
  const income = sumOf(transactions, 'income');
  const expense = sumOf(transactions, 'expense');

  return NextResponse.json({
    counts: {
      assignments: assignments.length,
      completedTasks,
      pendingTasks: assignments.length - completedTasks,
      activeCourses: new Set(schedule.map((item) => item.subject)).size,
      weeklyClassHours: weeklyClassHours(schedule),
      upcomingExams: exams.filter((exam) => serializeExam(exam, today).status === 'Upcoming')
        .length,
      notifications: notifications.length,
      unreadNotifications: notifications.filter((notification) => !notification.read).length,
      resources,
      transactions: transactions.length,
    },
    finance: { income, expense, net: income - expense },
    recentAssignments: assignments.slice(0, 3).map((item) => serializeAssignment(item, today)),
    recentNotifications: notifications.slice(0, 3),
  });
});
