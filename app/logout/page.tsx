'use client';

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from '@/lib/api';
import { useUser } from '../components/UserProvider';

export default function LogoutPage() {
  const router = useRouter();
  const { setUser } = useUser();
  const [loggedOut, setLoggedOut] = useState(false);
  const [error, setError] = useState('');

  const logout = useCallback(async () => {
    setError('');
    try {
      await api.post('/auth/logout');
      setUser(null);
      setLoggedOut(true);
    } catch {
      setError('Could not log you out. Check your connection and try again.');
    }
  }, [setUser]);

  useEffect(() => {
    logout();
  }, [logout]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-lg text-center">
        <div className="flex justify-center mb-4">
          <svg
            className="w-12 h-12 text-blue-600"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.8}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6A2.25 2.25 0 005.25 5.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l3-3m0 0l3 3m-3-3v12"
            />
          </svg>
        </div>

        {error ? (
          <>
            <p className="text-red-600">{error}</p>
            <button
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
              onClick={logout}
            >
              Try Again
            </button>
          </>
        ) : !loggedOut ? (
          <>
            <h2 className="text-xl font-semibold text-gray-800">
              Logging you out...
            </h2>
            <p className="mt-2 text-gray-500">Please wait a moment</p>
            <div className="mt-4 animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </>
        ) : (
          <>
            <h2 className="text-xl font-semibold text-gray-800">
              You have been logged out
            </h2>
            <p className="mt-2 text-gray-500">We hope to see you again soon!</p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg"
                onClick={() => router.push("/login")}
              >
                Back to Login
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
