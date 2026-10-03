import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { seedDatabase } from '@/lib/seed';
import { Assignment } from '@/lib/models/Assignment';
import { Exam } from '@/lib/models/Exam';
import { Notification } from '@/lib/models/Notification';
import { Resource } from '@/lib/models/Resource';
import { Schedule } from '@/lib/models/Schedule';
import { Transaction } from '@/lib/models/Transaction';
import { Budget } from '@/lib/models/Budget';
import { requireAuth, isAuthError } from '@/lib/auth';

// GET /api/v1/dashboard/summary
export async function GET(request: NextRequest) {
  await connectDB();
  await seedDatabase();

  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const [assignments, exams, notifications, resources, transactions, budgets, schedule] =
      await Promise.all([
        Assignment.find({ user: auth.id }),
        Exam.find({ user: auth.id }),
        Notification.find({ user: auth.id }),
        Resource.find({ user: auth.id }),
        Transaction.find({ user: auth.id }),
        Budget.find({ user: auth.id }),
        Schedule.find({ user: auth.id }),
      ]);

    const budget =
      budgets.sort(
        (a, b) =>
          new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
      )[0] || null;

    const income = transactions
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const expense = transactions
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const completedTasks = assignments.filter((a) => a.completed).length;
    const pendingTasks = assignments.filter((a) => !a.completed).length;
    const activeCourses = new Set(schedule.map((s) => s.subject)).size;
    const studyHours = schedule.length * 3 + completedTasks * 2;

    return NextResponse.json({
      counts: {
        assignments: assignments.length,
        completedTasks,
        pendingTasks,
        activeCourses,
        studyHours,
        upcomingExams: exams.filter((exam) => exam.status === 'Upcoming').length,
        notifications: notifications.length,
        unreadNotifications: notifications.filter((notification) => !notification.read).length,
        resources: resources.length,
        transactions: transactions.length,
      },
      finance: {
        income,
        expense,
        net: income - expense,
        budget,
      },
      recentAssignments: assignments.slice(0, 3),
      recentNotifications: notifications.slice(0, 3),
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
