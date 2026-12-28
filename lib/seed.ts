import bcrypt from 'bcryptjs';
import { DEMO_EMAIL, DEMO_MODE, DEMO_PASSWORD } from './config';
import { addDays, todayIn } from './dates';
import { connectDB } from './db';
import { User } from './models/User';
import { Assignment } from './models/Assignment';
import { Schedule } from './models/Schedule';
import { Exam } from './models/Exam';
import { Transaction } from './models/Transaction';
import { Budget } from './models/Budget';

/**
 * Fills an empty database with a sample account, in demo mode only: the demo
 * password is public. Cached so the check runs once per server process.
 */
declare global {
  var isDbSeeded: boolean | undefined;
  var dbSeedPromise: Promise<void> | null | undefined;
}

export async function seedDatabase(): Promise<void> {
  if (!DEMO_MODE || global.isDbSeeded) {
    return;
  }

  if (global.dbSeedPromise) {
    return global.dbSeedPromise;
  }

  global.dbSeedPromise = (async () => {
    try {
      await connectDB();

      const userCount = await User.countDocuments();
      if (userCount > 0) {
        global.isDbSeeded = true;
        return;
      }

      const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
      const user = await User.create({
        name: 'John Doe',
        email: DEMO_EMAIL,
        passwordHash,
        phone: '(555) 123-4567',
        major: 'Computer Science',
        year: 'Junior',
        studentId: '123456789',
        bio: 'Computer Science student with interests in artificial intelligence and web development.',
        address: '123 University Ave, College Town, ST 12345',
        dateOfBirth: '2000-05-15',
      });

      const today = todayIn();
      const day = (offset: number) => addDays(today, offset);

      await Promise.all([
        Assignment.insertMany([
          { user: user._id, title: 'Calculus Problem Set 5', subject: 'Mathematics', description: 'Complete problems 1-20 from Chapter 3', dueDate: day(2), priority: 'High', completed: false },
          { user: user._id, title: 'Programming Project', subject: 'Computer Science', description: 'Build a web application using React', dueDate: day(9), priority: 'High', completed: false },
          { user: user._id, title: 'Physics Lab Report', subject: 'Physics', description: 'Write report on pendulum experiment', dueDate: day(-3), priority: 'Medium', completed: true },
        ]),
        Schedule.insertMany([
          { user: user._id, day: 'Monday', time: '8:00 AM - 9:00 AM', subject: 'Mathematics', room: '201', professor: 'Dr. Smith', color: 'bg-blue-200 border-blue-500' },
          { user: user._id, day: 'Monday', time: '10:00 AM - 11:00 AM', subject: 'Physics', room: 'Lab 301', professor: 'Prof. Johnson', color: 'bg-green-200 border-green-500' },
          { user: user._id, day: 'Tuesday', time: '9:00 AM - 10:00 AM', subject: 'Computer Science', room: 'Computer Lab', professor: 'Dr. Davis', color: 'bg-purple-200 border-purple-500' },
        ]),
        Exam.insertMany([
          { user: user._id, subject: 'Mathematics', title: 'Calculus II - Midterm', date: day(3), time: '9:00 AM', location: 'Hall A', duration: '2 hours', status: 'Upcoming', priority: 'High' },
          { user: user._id, subject: 'Computer Science', title: 'Data Structures - Final', date: day(14), time: '2:00 PM', location: 'Lab 201', duration: '3 hours', status: 'Upcoming', priority: 'High' },
          { user: user._id, subject: 'Physics', title: 'Mechanics - Quiz', date: day(-4), time: '10:00 AM', location: 'Room 105', duration: '1 hour', status: 'Completed', priority: 'Medium' },
        ]),
        Transaction.insertMany([
          { user: user._id, description: 'Salary Deposit', amount: 2500, type: 'income', category: 'Salary', date: day(0), status: 'completed', paymentMethod: 'Direct Deposit', reference: 'REF-001' },
          { user: user._id, description: 'Grocery Shopping', amount: 85.5, type: 'expense', category: 'Food', date: day(-1), status: 'completed', paymentMethod: 'Credit Card', reference: 'REF-002' },
          { user: user._id, description: 'Freelance Project', amount: 500, type: 'income', category: 'Freelance', date: day(-2), status: 'completed', paymentMethod: 'PayPal', reference: 'REF-003' },
        ]),
        Budget.create({ user: user._id, limit: 2000 }),
      ]);

      global.isDbSeeded = true;
    } catch (err) {
      global.dbSeedPromise = null;
      console.error('Seed error:', err);
    }
  })();

  return global.dbSeedPromise;
}
