'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { DashboardSummary, getDashboardSummary } from '@/lib/api';
import { subjectStyle } from '@/lib/subjects';
import { isAppPath } from '@/lib/appPaths';

interface AppDataContextValue {
  stats: DashboardSummary | null;
  isLoading: boolean;
  refreshStats: () => Promise<void>;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [stats, setStats] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshStats = useCallback(async () => {
    try {
      const summary = await getDashboardSummary();
      setStats(summary);
    } catch {
      // stats unavailable when not authenticated
    }
  }, []);

  useEffect(() => {
    if (!isAppPath(pathname)) {
      setStats(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const summary = await getDashboardSummary();
        if (!cancelled) setStats(summary);
      } catch {
        if (!cancelled) setStats(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [pathname]);

  const value = useMemo(
    () => ({ stats, isLoading, refreshStats }),
    [stats, isLoading, refreshStats]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used within AppDataProvider');
  }
  return context;
}

const NO_SUBJECTS: string[] = [];

/** Gives any subject the same colour on every page. */
export function useSubjectStyle() {
  const order = useAppData().stats?.subjects ?? NO_SUBJECTS;
  return useCallback((subject: string) => subjectStyle(subject, order), [order]);
}
