'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import axios from 'axios';
import { getCurrentUser, uploadAvatar, UserProfile } from '@/lib/api';
import { PUBLIC_PATHS } from '@/lib/publicPaths';
import { useTheme } from './ThemeProvider';

interface UserContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  avatarSrc: string;
  firstName: string;
  refreshUser: () => Promise<void>;
  setUser: (user: UserProfile | null) => void;
  handleAvatarUpload: (file: File) => Promise<void>;
}

const UserContext = createContext<UserContextValue | null>(null);


function resolveAvatarSrc(avatarUrl?: string) {
  if (avatarUrl && avatarUrl.startsWith('/api/v1/')) {
    return avatarUrl;
  }
  return '/default-avatar.svg';
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { setTheme } = useTheme();

  // The saved theme applies on a new device; a choice made on this one wins.
  const savedTheme = user?.theme;
  useEffect(() => {
    if (savedTheme && !window.localStorage.getItem('theme')) setTheme(savedTheme);
  }, [savedTheme, setTheme]);

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setUser(null);
        if (!PUBLIC_PATHS.includes(pathname)) {
          router.push('/login');
        }
      }
    }
  }, [pathname, router]);

  useEffect(() => {
    if (PUBLIC_PATHS.includes(pathname)) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const currentUser = await getCurrentUser();
        if (!cancelled) setUser(currentUser);
      } catch (error) {
        if (!cancelled) {
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            router.push('/login');
          }
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [pathname, router]);

  const handleAvatarUpload = useCallback(async (file: File) => {
    const updatedUser = await uploadAvatar(file);
    setUser(updatedUser);
  }, []);

  const firstName = useMemo(() => {
    if (!user?.name) return '';
    return user.name.trim().split(/\s+/)[0] || user.name;
  }, [user?.name]);

  const avatarSrc = useMemo(() => resolveAvatarSrc(user?.avatarUrl), [user?.avatarUrl]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      avatarSrc,
      firstName,
      refreshUser,
      setUser,
      handleAvatarUpload,
    }),
    [user, isLoading, avatarSrc, firstName, refreshUser, handleAvatarUpload]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}

export function useUserOptional() {
  return useContext(UserContext);
}
