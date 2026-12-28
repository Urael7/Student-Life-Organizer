import mongoose from 'mongoose';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as assignment from '@/app/api/v1/assignments/[id]/route';
import * as download from '@/app/api/v1/assignments/[id]/download/route';
import * as submit from '@/app/api/v1/assignments/[id]/submit/route';
import * as assignments from '@/app/api/v1/assignments/route';
import * as forgot from '@/app/api/v1/auth/forgot-password/route';
import * as login from '@/app/api/v1/auth/login/route';
import * as reset from '@/app/api/v1/auth/reset-password/route';
import * as signup from '@/app/api/v1/auth/signup/route';
import * as spending from '@/app/api/v1/analytics/spending/route';
import * as budget from '@/app/api/v1/budgets/current/route';
import * as summary from '@/app/api/v1/dashboard/summary/route';
import * as exams from '@/app/api/v1/exams/route';
import * as notification from '@/app/api/v1/notifications/[id]/route';
import * as notifications from '@/app/api/v1/notifications/route';
import * as resourceDownload from '@/app/api/v1/resources/[id]/download/route';
import * as resources from '@/app/api/v1/resources/route';
import * as schedule from '@/app/api/v1/schedule/route';
import * as transactions from '@/app/api/v1/transactions/route';
import * as avatar from '@/app/api/v1/users/me/avatar/route';
import * as me from '@/app/api/v1/users/me/route';
import { MAX_UPLOAD_BYTES } from '@/lib/config';
import { addDays, todayIn, weekdayOf } from '@/lib/dates';
import { User } from '@/lib/models/User';
import { sendPasswordReset } from '@/lib/server/mail';
import { call, newUser, sessionCookie } from './helpers';

const { background } = vi.hoisted(() => ({ background: [] as Promise<unknown>[] }));

vi.mock('next/server', async (original) => ({
  ...(await original<typeof import('next/server')>()),
  after: (task: () => Promise<unknown>) => background.push(task()),
}));
vi.mock('@/lib/server/mail', () => ({
  isMailConfigured: () => true,
  sendPasswordReset: vi.fn(),
}));

const today = todayIn('UTC');
let cookie: string;
let email: string;

beforeEach(async () => {
  ({ cookie, email } = await newUser());
});

afterAll(() => mongoose.disconnect());

const newAssignment = (values = {}) => ({
  title: 'Essay',
  subject: 'English',
  description: '',
  dueDate: addDays(today, 10),
  ...values,
});

async function create(route: typeof assignments.POST, body: unknown, as = cookie) {
  const response = await call(route, { body, cookie: as });
  expect(response.status).toBe(201);
  return response.json();
}

function upload(field: string, file: File, fields: Record<string, string> = {}) {
  const form = new FormData();
  form.append(field, file);
  for (const [name, value] of Object.entries(fields)) form.append(name, value);
  return form;
}

describe('accounts', () => {
  it('needs a session', async () => {
    expect((await call(assignments.GET)).status).toBe(401);
    expect((await call(assignments.GET, { cookie: 'authToken=forged' })).status).toBe(401);
  });

  it.each(['short1', 'onlyletters', '1234567890'])('refuses the password %s', async (password) => {
    const response = await call(signup.POST, {
      body: { name: 'A', email: 'weak@test.dev', password },
    });
    expect(response.status).toBe(400);
  });

  it('keeps the token out of the response body', async () => {
    const response = await call(login.POST, { body: { email, password: 'passw0rd1' } });
    expect(response.status).toBe(200);
    expect(Object.keys(await response.json())).toEqual(['user']);
    expect(response.cookies.get('authToken')).toMatchObject({ httpOnly: true });
    expect(response.cookies.get('authToken')?.maxAge).toBeUndefined();
  });

  it('remembers the session for 30 days on request', async () => {
    const response = await call(login.POST, {
      body: { email, password: 'passw0rd1', remember: true },
    });
    expect(response.cookies.get('authToken')?.maxAge).toBe(30 * 24 * 60 * 60);
  });

  it('refuses query objects in place of an email', async () => {
    const response = await call(login.POST, { body: { email: { $gt: '' }, password: 'x' } });
    expect(response.status).toBe(400);
  });

  it('blocks the public demo account outside demo mode', async () => {
    const response = await call(signup.POST, {
      body: { name: 'A', email: 'student@example.com', password: 'Password123!' },
    });
    expect(response.status).toBe(409);
  });

  it('limits repeated login attempts', async () => {
    const attempt = () => call(login.POST, { body: { email, password: 'wrong' } });
    for (let i = 0; i < 10; i += 1) expect((await attempt()).status).toBe(401);
    expect((await attempt()).status).toBe(429);
  });

  it('resets a password once and ends old sessions', async () => {
    expect((await call(forgot.POST, { body: { email } })).status).toBe(200);
    await Promise.all(background);
    const [recipient, token] = vi.mocked(sendPasswordReset).mock.lastCall!;
    expect(recipient).toBe(email);

    const body = { token, password: 'newpassw0rd' };
    expect((await call(reset.POST, { body })).status).toBe(200);
    expect((await call(reset.POST, { body })).status).toBe(400);
    expect((await call(me.GET, { cookie })).status).toBe(401);

    const response = await call(login.POST, { body: { email, password: 'newpassw0rd' } });
    expect((await call(me.GET, { cookie: sessionCookie(response) })).status).toBe(200);
  });

  it('refuses an expired reset link', async () => {
    await call(forgot.POST, { body: { email } });
    await Promise.all(background);
    const [, token] = vi.mocked(sendPasswordReset).mock.lastCall!;
    await User.updateOne({ email }, { resetTokenExpiresAt: new Date(Date.now() - 1000) });
    const response = await call(reset.POST, { body: { token, password: 'newpassw0rd' } });
    expect(response.status).toBe(400);
  });

  it('does not reveal whether an account exists', async () => {
    const known = await call(forgot.POST, { body: { email } });
    const unknown = await call(forgot.POST, { body: { email: 'nobody@test.dev' } });
    expect(await unknown.json()).toEqual(await known.json());
  });
});

describe('assignments', () => {
  it('reports status from the due date', async () => {
    await create(assignments.POST, newAssignment({ dueDate: addDays(today, -1) }));
    await create(assignments.POST, newAssignment({ dueDate: today }));
    const list = await (await call(assignments.GET, { cookie })).json();
    expect(list.map((item: { status: string }) => item.status)).toEqual(['Pending', 'Overdue']);
  });

  it('keeps fields that a partial update leaves out', async () => {
    const { _id } = await create(assignments.POST, newAssignment({ priority: 'High' }));
    const response = await call(assignment.PATCH, {
      cookie,
      params: { id: _id },
      body: { completed: true },
    });
    expect(await response.json()).toMatchObject({ status: 'Completed', priority: 'High' });
  });

  it('cannot be read, changed, deleted or given away by others', async () => {
    const { _id } = await create(assignments.POST, newAssignment());
    const params = { id: _id };
    const other = await newUser();

    for (const route of [assignment.GET, assignment.DELETE]) {
      expect((await call(route, { cookie: other.cookie, params })).status).toBe(404);
    }
    const stolen = await call(assignment.PATCH, {
      cookie: other.cookie,
      params,
      body: { title: 'Mine' },
    });
    expect(stolen.status).toBe(404);

    const otherId = (await User.findOne({ email: other.email }))!.id;
    await call(assignment.PATCH, { cookie, params, body: { user: otherId, title: 'Still mine' } });
    expect((await call(assignment.GET, { cookie, params })).status).toBe(200);
  });

  it('answers bad input with a reason', async () => {
    const invalid = await call(assignments.POST, {
      cookie,
      body: newAssignment({ dueDate: '2026-02-31' }),
    });
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).message).toContain('valid date');
    const badId = await call(assignment.GET, { cookie, params: { id: 'nope' } });
    expect(badId.status).toBe(404);
  });

  it('returns an uploaded file with an Amharic name', async () => {
    const { _id } = await create(assignments.POST, newAssignment());
    const params = { id: _id };
    const file = new File(['ሰላም'], 'ማስታወሻ.txt', { type: 'text/plain' });
    const saved = await call(submit.POST, { cookie, params, body: upload('file', file) });
    expect(await saved.json()).toMatchObject({ status: 'Completed' });

    const response = await call(download.GET, { cookie, params });
    expect(response.status).toBe(200);
    expect(response.headers.get('content-disposition')).toContain(encodeURIComponent('ማስታወሻ.txt'));
    expect(await response.text()).toBe('ሰላም');
  });

  it('refuses files over the limit', async () => {
    const { _id } = await create(assignments.POST, newAssignment());
    const file = new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], 'big.bin');
    const response = await call(submit.POST, {
      cookie,
      params: { id: _id },
      body: upload('file', file),
    });
    expect(response.status).toBe(413);
  });
});

describe('reminders', () => {
  const titles = async () =>
    (await (await call(notifications.GET, { cookie })).json()).map(
      (item: { title: string }) => item.title
    );

  it('starts empty', async () => {
    expect(await titles()).toEqual([]);
  });

  it('covers deadlines, exams and budget without repeating', async () => {
    await create(assignments.POST, newAssignment({ dueDate: addDays(today, 1) }));
    await create(assignments.POST, newAssignment({ dueDate: addDays(today, -1) }));
    await create(assignments.POST, newAssignment({ dueDate: addDays(today, 9) }));
    await create(exams.POST, {
      title: 'Midterm',
      subject: 'Math',
      date: addDays(today, 3),
      time: '9:00 AM',
      location: 'Hall A',
      duration: '2 hours',
    });
    await call(budget.PUT, { cookie, body: { limit: 100 } });
    await create(transactions.POST, {
      description: 'Books',
      amount: 85,
      type: 'expense',
      category: 'Education',
      date: today,
    });

    const expected = [
      'Assignment due soon',
      'Assignment overdue',
      'Budget almost used',
      'Upcoming exam',
    ];
    await Promise.all([titles(), titles(), titles()]);
    expect((await titles()).sort()).toEqual(expected);
  });

  it('stays dismissed, and goes away once the work is done', async () => {
    const first = await create(assignments.POST, newAssignment({ dueDate: today }));
    await create(assignments.POST, newAssignment({ title: 'Lab', dueDate: today }));
    const list = await (await call(notifications.GET, { cookie })).json();
    const lab = list.find((item: { message: string }) => item.message.startsWith('Lab'));

    await call(notification.DELETE, { cookie, params: { id: lab._id } });
    expect(await titles()).toHaveLength(1);

    await call(assignment.PATCH, { cookie, params: { id: first._id }, body: { completed: true } });
    expect(await titles()).toEqual([]);
  });

  it('marks everything as read', async () => {
    await create(assignments.POST, newAssignment({ dueDate: today }));
    const unread = async () =>
      (await (await call(summary.GET, { cookie })).json()).counts.unreadNotifications;
    expect(await unread()).toBe(1);
    await call(notifications.PATCH, { cookie });
    expect(await unread()).toBe(0);
  });
});

describe('overview', () => {
  it('merges open deadlines, soonest first', async () => {
    const done = await create(assignments.POST, newAssignment({ title: 'Done', dueDate: today }));
    await call(assignment.PATCH, { cookie, params: { id: done._id }, body: { completed: true } });
    await create(assignments.POST, newAssignment({ title: 'Later', dueDate: addDays(today, 5) }));
    await create(assignments.POST, newAssignment({ title: 'Late', dueDate: addDays(today, -1) }));
    await create(exams.POST, {
      title: 'Exam',
      subject: 'Math',
      date: addDays(today, 2),
      time: '9:00 AM',
      location: 'Hall A',
      duration: '2 hours',
    });

    const overview = await (await call(summary.GET, { cookie })).json();
    expect(overview.deadlines.map((item: { title: string }) => item.title)).toEqual(['Late', 'Exam', 'Later']);
    expect(overview.counts).toMatchObject({ pendingTasks: 2, overdueTasks: 1, completedTasks: 1 });
    expect(overview.subjects).toEqual(['english', 'math']);
  });

  it('lists only classes on today\'s weekday', async () => {
    const lesson = { time: '8:00 AM - 9:00 AM', room: '1', professor: 'Dr. A' };
    await create(schedule.POST, { ...lesson, subject: 'Art', day: weekdayOf(today) });
    await create(schedule.POST, { ...lesson, subject: 'Law', day: weekdayOf(addDays(today, 1)) });
    const { classesToday } = await (await call(summary.GET, { cookie })).json();
    expect(classesToday.map((item: { subject: string }) => item.subject)).toEqual(['Art']);
  });
});

describe('money', () => {
  const pay = (values: object) =>
    create(transactions.POST, {
      description: 'Item',
      amount: 50,
      type: 'expense',
      category: 'Food',
      date: today,
      ...values,
    });

  it('counts only this month against the budget', async () => {
    await pay({});
    await pay({ date: addDays(today, -40) });
    await pay({ status: 'failed' });
    const response = await call(budget.PUT, { cookie, body: { limit: 2000 } });
    expect(await response.json()).toEqual({
      budget: { month: today.slice(0, 7), limit: 2000, used: 50 },
    });
  });

  it('keeps income out of spending', async () => {
    await pay({});
    await pay({ type: 'income', amount: 9000 });
    const response = await call(spending.GET, { cookie, query: '?months=1' });
    expect((await response.json()).monthly).toEqual([{ month: today.slice(0, 7), amount: 50 }]);
  });

  it('refuses amounts that are not positive', async () => {
    const body = { description: 'x', amount: -5, type: 'expense', category: 'Food', date: today };
    expect((await call(transactions.POST, { cookie, body })).status).toBe(400);
  });
});

describe('resources', () => {
  const share = async (visibility: string, courseCode = '') => {
    const file = new File(['notes'], 'notes.txt', { type: 'text/plain' });
    const response = await call(resources.POST, {
      cookie,
      body: upload('files', file, {
        title: `${visibility} notes`,
        category: 'Notes',
        visibility,
        courseCode,
      }),
    });
    return response;
  };

  it('shares course files only with students on that course', async () => {
    const shared = await (await share('course', 'Physics (Lab)')).json();
    const params = { id: shared.resources[0]._id };
    const other = await newUser();
    const fetchFile = () => call(resourceDownload.GET, { cookie: other.cookie, params });
    expect((await fetchFile()).status).toBe(404);

    await create(
      schedule.POST,
      {
        subject: 'physics (lab)',
        day: 'Monday',
        time: '8:00 AM - 9:00 AM',
        room: '1',
        professor: 'Dr. A',
      },
      other.cookie
    );
    expect((await fetchFile()).status).toBe(200);
  });

  it('hides private files and needs a course for course files', async () => {
    const { resources: created } = await (await share('private')).json();
    const other = await newUser();
    const response = await call(resourceDownload.GET, {
      cookie: other.cookie,
      params: { id: created[0]._id },
    });
    expect(response.status).toBe(404);
    expect((await share('course')).status).toBe(400);
  });
});

describe('avatars', () => {
  it('serves images with their own type and refuses SVG', async () => {
    const png = new File(['png'], 'me.png', { type: 'image/png' });
    expect((await call(avatar.POST, { cookie, body: upload('avatar', png) })).status).toBe(200);
    expect((await call(avatar.GET, { cookie })).headers.get('content-type')).toBe('image/png');

    const svg = new File(['<svg/>'], 'me.svg', { type: 'image/svg+xml' });
    expect((await call(avatar.POST, { cookie, body: upload('avatar', svg) })).status).toBe(400);
  });
});
