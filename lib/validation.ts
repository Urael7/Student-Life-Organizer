import { z } from 'zod';
import { isIsoDate } from './dates';

const text = (max: number) => z.string().trim().max(max);
const required = (label: string, max = 200) =>
  text(max).min(1, `${label} is required`);
const isoDate = z.string().refine(isIsoDate, 'Enter a valid date (YYYY-MM-DD)');
const priority = z.enum(['High', 'Medium', 'Low']);

const email = z.string().trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address'));

export const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/\p{L}/u, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number')
  // bcrypt silently ignores everything after 72 bytes.
  .refine((value) => new TextEncoder().encode(value).length <= 72, 'Password is too long');

export const signupSchema = z.object({
  name: required('Name', 100),
  email,
  password,
  phone: text(30).default(''),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required').max(200),
  remember: z.boolean().default(false),
});

export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ token: z.string().min(1).max(200), password });

export const profileSchema = z
  .object({
    name: required('Name', 100),
    email,
    phone: text(30),
    major: text(100),
    year: text(50),
    studentId: text(50),
    bio: text(1000),
    address: text(300),
    dateOfBirth: z.union([z.literal(''), isoDate]),
  })
  .partial();

export const themeSchema = z.object({ theme: z.enum(['light', 'dark']) });

// Defaults for optional fields live in the Mongoose models, so that a partial
// update never resets a field the client did not send.
export const assignmentSchema = z.object({
  title: required('Title'),
  subject: required('Subject', 100),
  description: text(2000).optional(),
  dueDate: isoDate,
  priority: priority.optional(),
  completed: z.boolean().optional(),
});

export const examSchema = z.object({
  subject: required('Subject', 100),
  title: required('Title'),
  date: isoDate,
  time: required('Time', 50),
  location: required('Location'),
  duration: required('Duration', 50),
  status: z.enum(['Upcoming', 'Completed', 'Cancelled']).optional(),
  priority: priority.optional(),
});

export const scheduleSchema = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  time: required('Time', 50),
  subject: required('Subject', 100),
  room: required('Room', 100),
  professor: required('Professor', 100),
  color: z.string().regex(/^bg-[a-z]+-200 border-[a-z]+-500$/).optional(),
});

export const transactionSchema = z.object({
  description: required('Description'),
  amount: z.number('Enter an amount').positive('Amount must be greater than zero').max(1e12),
  type: z.enum(['income', 'expense']),
  category: required('Category', 100),
  date: isoDate,
  status: z.enum(['completed', 'pending', 'failed']).optional(),
  paymentMethod: text(100).optional(),
  reference: text(100).optional(),
});

export const notificationUpdateSchema = z.object({ read: z.boolean() });

export const budgetSchema = z.object({
  limit: z.number('Enter a limit').positive('Limit must be greater than zero').max(1e12),
});

const resourceFields = z.object({
  title: required('Title'),
  description: text(2000).optional(),
  category: required('Category', 100),
  tags: z.array(text(50)).max(20).optional(),
  visibility: z.enum(['public', 'private', 'course']).optional(),
  courseCode: text(100).optional(),
});

export const resourceSchema = resourceFields.refine(
  (value) => value.visibility !== 'course' || Boolean(value.courseCode),
  { message: 'Enter the course for a course-only resource', path: ['courseCode'] }
);
export const resourceUpdateSchema = resourceFields.partial();
