import axios from 'axios';

// Same-origin by default, so the session cookie is sent with every request.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.trim() || '';

export const api = axios.create({
  baseURL: API_BASE_URL ? `${API_BASE_URL}/api/v1` : '/api/v1',
  withCredentials: true,
});

// Lets the server work out "today" and "overdue" on the student's own calendar.
api.interceptors.request.use((config) => {
  config.headers.set('X-Timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
  return config;
});

/** The server's own explanation of a failed request, or `fallback`. */
export function errorMessage(error: unknown, fallback: string): string {
  const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
  return typeof message === 'string' ? message : fallback;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  major: string;
  year: string;
  studentId: string;
  bio: string;
  address: string;
  dateOfBirth: string;
  avatarUrl: string;
  theme: 'light' | 'dark' | null;
}

export async function getCurrentUser(): Promise<UserProfile> {
  const { data } = await api.get<{ user: UserProfile }>('/auth/me');
  return data.user;
}

export async function updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
  const { data } = await api.patch<{ user: UserProfile }>('/users/me', updates);
  return data.user;
}

export async function saveTheme(theme: 'light' | 'dark'): Promise<void> {
  await api.patch('/users/me/theme', { theme });
}

export async function uploadAvatar(file: File): Promise<UserProfile> {
  const formData = new FormData();
  formData.append('avatar', file);
  const { data } = await api.post<{ user: UserProfile }>('/users/me/avatar', formData);
  return data.user;
}


export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'Completed' | 'Overdue';
  completed: boolean;
  submissionFileId?: string;
  submissionOriginalName?: string;
  submissionMimeType?: string;
  submissionFileSize?: number;
  submittedAt?: string;
}

export interface AppNotification {
  _id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  category: string;
  createdAt: string;
}

export async function getNotifications(): Promise<AppNotification[]> {
  const { data } = await api.get<AppNotification[]>('/notifications');
  return data;
}

export async function markNotificationRead(id: string): Promise<AppNotification> {
  const { data } = await api.patch<AppNotification>(`/notifications/${id}`, { read: true });
  return data;
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.patch('/notifications');
}

export async function deleteNotification(id: string): Promise<void> {
  await api.delete(`/notifications/${id}`);
}

export interface Deadline {
  id: string;
  kind: 'assignment' | 'exam';
  title: string;
  subject: string;
  date: string;
}

export interface DashboardSummary {
  counts: {
    assignments: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
    activeCourses: number;
    weeklyClassHours: number;
    upcomingExams: number;
    unreadNotifications: number;
  };
  classesToday: ScheduleItem[];
  deadlines: Deadline[];
  budget: CurrentBudget;
  /** Every subject in use, in the order that decides its colour. */
  subjects: string[];
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>('/dashboard/summary');
  return data;
}

export async function getAssignments(): Promise<Assignment[]> {
  const { data } = await api.get<Assignment[]>('/assignments');
  return data;
}

export type AssignmentInput = Pick<
  Assignment,
  'title' | 'subject' | 'description' | 'dueDate' | 'priority'
>;

export async function createAssignment(assignment: AssignmentInput): Promise<Assignment> {
  const { data } = await api.post<Assignment>('/assignments', assignment);
  return data;
}

export async function updateAssignment(id: string, updates: Partial<Assignment>): Promise<Assignment> {
  const { data } = await api.patch<Assignment>(`/assignments/${id}`, updates);
  return data;
}

export async function deleteAssignment(id: string): Promise<void> {
  await api.delete(`/assignments/${id}`);
}

export async function submitAssignmentFile(id: string, file: File): Promise<Assignment> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<Assignment>(`/assignments/${id}/submit`, formData);
  return data;
}

export async function downloadAssignmentFile(id: string, filename: string): Promise<void> {
  const response = await api.get(`/assignments/${id}/download`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export interface Resource {
  _id: string;
  user: string | { _id: string; name: string };
  title: string;
  description: string;
  category: string;
  tags: string[];
  visibility: 'public' | 'private' | 'course';
  courseCode: string;
  originalName: string;
  fileName: string;
  fileId: string;
  mimeType: string;
  fileSize: number;
  downloads: number;
  createdAt: string;
}

export async function getResources(): Promise<Resource[]> {
  const { data } = await api.get<Resource[]>('/resources');
  return data;
}

export async function createResource(formData: FormData): Promise<{ resources: Resource[] }> {
  const { data } = await api.post<{ resources: Resource[] }>('/resources', formData);
  return data;
}

export async function deleteResource(id: string): Promise<void> {
  await api.delete(`/resources/${id}`);
}

export async function downloadResourceFile(id: string, filename: string): Promise<void> {
  const response = await api.get(`/resources/${id}/download`, {
    responseType: 'blob',
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export interface Exam {
  _id: string;
  subject: string;
  title: string;
  date: string;
  time: string;
  location: string;
  duration: string;
  status: 'Upcoming' | 'Completed' | 'Cancelled';
  priority: 'High' | 'Medium' | 'Low';
}

export async function getExams(): Promise<Exam[]> {
  const { data } = await api.get<Exam[]>('/exams');
  return data;
}

export type ExamInput = Omit<Exam, '_id' | 'status'>;

export async function createExam(exam: ExamInput): Promise<Exam> {
  const { data } = await api.post<Exam>('/exams', exam);
  return data;
}

export async function updateExam(id: string, updates: Partial<Exam>): Promise<Exam> {
  const { data } = await api.patch<Exam>(`/exams/${id}`, updates);
  return data;
}

export async function deleteExam(id: string): Promise<void> {
  await api.delete(`/exams/${id}`);
}

export interface ScheduleItem {
  _id: string;
  day: string;
  time: string;
  subject: string;
  room: string;
  professor: string;
}

export async function getSchedule(): Promise<ScheduleItem[]> {
  const { data } = await api.get<ScheduleItem[]>('/schedule');
  return data;
}

export async function createScheduleItem(item: Omit<ScheduleItem, '_id'>): Promise<ScheduleItem> {
  const { data } = await api.post<ScheduleItem>('/schedule', item);
  return data;
}

export async function updateScheduleItem(
  id: string,
  updates: Omit<ScheduleItem, '_id'>
): Promise<ScheduleItem> {
  const { data } = await api.patch<ScheduleItem>(`/schedule/${id}`, updates);
  return data;
}

export async function deleteScheduleItem(id: string): Promise<void> {
  await api.delete(`/schedule/${id}`);
}

export interface ApiTransaction {
  _id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
  paymentMethod: string;
  reference: string;
  createdAt?: string;
}

export async function getTransactions(): Promise<ApiTransaction[]> {
  const { data } = await api.get<ApiTransaction[]>('/transactions');
  return data;
}

export type TransactionInput = Omit<ApiTransaction, '_id' | 'createdAt'>;

export async function createTransaction(item: TransactionInput): Promise<ApiTransaction> {
  const { data } = await api.post<ApiTransaction>('/transactions', item);
  return data;
}

export async function updateTransaction(
  id: string,
  updates: Partial<ApiTransaction>
): Promise<ApiTransaction> {
  const { data } = await api.patch<ApiTransaction>(`/transactions/${id}`, updates);
  return data;
}

export async function deleteTransaction(id: string): Promise<void> {
  await api.delete(`/transactions/${id}`);
}

export interface CurrentBudget {
  /** `YYYY-MM` */
  month: string;
  /** Spent this month, from the recorded transactions. */
  used: number;
  /** 0 until the user sets a limit. */
  limit: number;
}

export async function getCurrentBudget(): Promise<CurrentBudget> {
  const { data } = await api.get<{ budget: CurrentBudget }>('/budgets/current');
  return data.budget;
}

export async function updateBudgetLimit(limit: number): Promise<CurrentBudget> {
  const { data } = await api.put<{ budget: CurrentBudget }>('/budgets/current', { limit });
  return data.budget;
}

export interface SpendingAnalytics {
  monthly: { month: string; amount: number }[];
  categories: { name: string; amount: number; percentage: number }[];
}

export async function getSpendingAnalytics(months: number): Promise<SpendingAnalytics> {
  const { data } = await api.get<SpendingAnalytics>('/analytics/spending', { params: { months } });
  return data;
}
