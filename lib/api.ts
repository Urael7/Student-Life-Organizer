import axios from 'axios';

// Use same-origin proxy by default so auth cookies persist across page refreshes.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.trim() || '';

export const api = axios.create({
  baseURL: API_BASE_URL ? `${API_BASE_URL}/api/v1` : '/api/v1',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.sessionStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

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
  theme: 'light' | 'dark';
}

export async function getCurrentUser(): Promise<UserProfile> {
  const { data } = await api.get<{ user: UserProfile }>('/auth/me');
  return data.user;
}

export async function updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
  const { data } = await api.patch<{ user: UserProfile }>('/users/me', updates);
  return data.user;
}

export async function uploadAvatar(file: File): Promise<UserProfile> {
  const formData = new FormData();
  formData.append('avatar', file);
  const { data } = await api.post<{ user: UserProfile }>('/users/me/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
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

export interface DashboardSummary {
  counts: {
    assignments: number;
    completedTasks: number;
    pendingTasks: number;
    activeCourses: number;
    studyHours: number;
    upcomingExams: number;
    notifications: number;
    unreadNotifications: number;
    resources: number;
    transactions: number;
  };
  finance: {
    income: number;
    expense: number;
    net: number;
    budget: unknown;
  };
  recentAssignments: Assignment[];
  recentNotifications: unknown[];
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>('/dashboard/summary');
  return data;
}

export async function getAssignments(): Promise<Assignment[]> {
  const { data } = await api.get<Assignment[]>('/assignments');
  return data;
}

export async function createAssignment(assignment: Omit<Assignment, '_id' | 'status' | 'completed'> & Partial<Pick<Assignment, 'status' | 'completed'>>): Promise<Assignment> {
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
  const { data } = await api.post<Assignment>(`/assignments/${id}/submit`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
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
  const { data } = await api.post<{ resources: Resource[] }>('/resources', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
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

export async function createExam(exam: Omit<Exam, '_id' | 'status' | 'priority'> & Partial<Pick<Exam, 'status' | 'priority'>>): Promise<Exam> {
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
  color: string;
}

export async function getSchedule(): Promise<ScheduleItem[]> {
  const { data } = await api.get<ScheduleItem[]>('/schedule');
  return data;
}

export async function createScheduleItem(item: Omit<ScheduleItem, '_id'>): Promise<ScheduleItem> {
  const { data } = await api.post<ScheduleItem>('/schedule', item);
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

export async function createTransaction(
  item: Omit<ApiTransaction, '_id' | 'createdAt'>
): Promise<ApiTransaction> {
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
  _id?: string;
  month: string;
  used: number;
  limit: number;
  updatedAt?: string;
}

export async function getCurrentBudget(): Promise<CurrentBudget | null> {
  const { data } = await api.get<{ budget: CurrentBudget | null }>('/budgets/current');
  return data.budget;
}

export async function updateCurrentBudget(
  budget: Partial<Pick<CurrentBudget, 'month' | 'used' | 'limit'>>
): Promise<CurrentBudget> {
  const { data } = await api.put<{ budget: CurrentBudget }>('/budgets/current', budget);
  return data.budget;
}

export interface SpendingAnalytics {
  monthly: { month: string; amount: number }[];
  categories: { name: string; amount: number; percentage: number }[];
}

export async function getSpendingAnalytics(): Promise<SpendingAnalytics> {
  const { data } = await api.get<SpendingAnalytics>('/analytics/spending');
  return data;
}


