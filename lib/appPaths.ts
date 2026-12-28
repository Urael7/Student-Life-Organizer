const APP_PATHS = [
  '/dashboard',
  '/ClassSchedule',
  '/Assignments',
  '/Exams',
  '/BudgetTracker',
  '/Transaction',
  '/SpendingAnalysis',
  '/resources',
  '/Notifications',
  '/profile',
];

/** Whether a page needs a signed-in user. */
export function isAppPath(pathname: string): boolean {
  return APP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
