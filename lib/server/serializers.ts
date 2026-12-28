import { daysUntil } from '../dates';
import { IAssignment } from '../models/Assignment';
import { IExam } from '../models/Exam';
import { IUser } from '../models/User';

export function serializeUser(user: IUser) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone,
    major: user.major,
    year: user.year,
    studentId: user.studentId,
    bio: user.bio,
    address: user.address,
    dateOfBirth: user.dateOfBirth,
    avatarUrl: user.avatarUrl,
    theme: user.theme,
  };
}

/** Status follows from the due date, so an assignment turns overdue by itself. */
export function serializeAssignment(item: IAssignment, today: string) {
  const status = item.completed
    ? 'Completed'
    : daysUntil(item.dueDate, today) < 0
      ? 'Overdue'
      : 'Pending';
  return { ...item.toJSON(), status };
}

/** An exam whose date has passed is no longer upcoming. */
export function serializeExam(item: IExam, today: string) {
  const isPast = daysUntil(item.date, today) < 0;
  return {
    ...item.toJSON(),
    status: item.status === 'Upcoming' && isPast ? 'Completed' : item.status,
  };
}
