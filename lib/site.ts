export const SITE_NAME = 'UniMate';
export const SITE_DESCRIPTION =
  'A free planner for students: classes, assignments, exams, study files and a monthly budget in one place.';
export const REPO_URL = 'https://github.com/Urael7/Student-Life-Organizer';

export function siteUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : 'http://localhost:3000';
}

/** Runs in <head> before the first paint, so the page never flashes the wrong theme. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('theme')}catch(e){}
document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'`;
