import type { Types } from 'mongoose';
import { daysUntil, formatMonth } from '../dates';
import { sumOf } from '../finance';
import { Assignment } from '../models/Assignment';
import { Budget } from '../models/Budget';
import { Exam } from '../models/Exam';
import { INotification, Notification } from '../models/Notification';
import { Transaction } from '../models/Transaction';

const ASSIGNMENT_NOTICE_DAYS = 2;
const EXAM_NOTICE_DAYS = 3;
const BUDGET_WARNING_RATIO = 0.8;

type Reminder = Pick<INotification, 'title' | 'message' | 'type' | 'category'> & { key: string };

const within = (days: number, limit: number) => days >= 0 && days <= limit;

async function currentReminders(userId: string, today: string): Promise<Reminder[]> {
  const month = today.slice(0, 7);
  const [assignments, exams, budget, transactions] = await Promise.all([
    Assignment.find({ user: userId, completed: false }),
    Exam.find({ user: userId, status: 'Upcoming' }),
    Budget.findOne({ user: userId }).sort({ updatedAt: -1 }),
    Transaction.find({ user: userId, type: 'expense', date: { $regex: `^${month}` } }),
  ]);

  const reminders: Reminder[] = [];

  for (const { _id, title, subject, dueDate } of assignments) {
    const days = daysUntil(dueDate, today);
    if (days < 0) {
      reminders.push({
        key: `assignment-overdue:${_id}:${dueDate}`,
        title: 'Assignment overdue',
        message: `${title} (${subject}) was due on ${dueDate}.`,
        type: 'error',
        category: 'Academic',
      });
    } else if (within(days, ASSIGNMENT_NOTICE_DAYS)) {
      reminders.push({
        key: `assignment-due:${_id}:${dueDate}`,
        title: 'Assignment due soon',
        message: `${title} (${subject}) is due on ${dueDate}.`,
        type: 'warning',
        category: 'Academic',
      });
    }
  }

  for (const { _id, title, date, time, location } of exams) {
    if (within(daysUntil(date, today), EXAM_NOTICE_DAYS)) {
      reminders.push({
        key: `exam:${_id}:${date}`,
        title: 'Upcoming exam',
        message: `${title} is on ${date} at ${time}, ${location}.`,
        type: 'warning',
        category: 'Academic',
      });
    }
  }

  const spent = sumOf(transactions, 'expense', month);
  if (budget && budget.limit > 0 && spent >= budget.limit * BUDGET_WARNING_RATIO) {
    const over = spent > budget.limit;
    reminders.push({
      key: `budget-${over ? 'over' : 'near'}:${month}`,
      title: over ? 'Budget exceeded' : 'Budget almost used',
      message: `You have spent ETB ${spent.toFixed(2)} of your ETB ${budget.limit.toFixed(2)} limit for ${formatMonth(month)}.`,
      type: over ? 'error' : 'warning',
      category: 'Financial',
    });
  }

  return reminders;
}

/**
 * Brings a user's automatic reminders in line with their data: adds new ones
 * and drops those that no longer apply. Each has a stable key, so repeated
 * calls never duplicate a reminder or revive one the user dismissed.
 */
export async function syncReminders(userId: string, today: string): Promise<void> {
  const reminders = await currentReminders(userId, today);
  const now = new Date();
  const user = userId as unknown as Types.ObjectId;

  await Notification.deleteMany({
    user: userId,
    key: { $type: 'string', $nin: reminders.map((reminder) => reminder.key) },
  });

  if (reminders.length === 0) return;

  try {
    await Notification.bulkWrite(
      reminders.map(({ key, ...content }) => ({
        updateOne: {
          filter: { user, key },
          update: {
            $set: content,
            $setOnInsert: { read: false, dismissed: false, createdAt: now, updatedAt: now },
          },
          upsert: true,
          timestamps: false,
        },
      })),
      { ordered: false }
    );
  } catch (error) {
    // A parallel request inserted the same reminder first.
    if ((error as { code?: number }).code !== 11000) throw error;
  }
}
