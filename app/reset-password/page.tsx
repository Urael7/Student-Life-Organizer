'use client'

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useState } from 'react';
import { api, errorMessage } from '@/lib/api';
import { PASSWORD_HINT } from '@/lib/config';

function ResetPasswordForm() {
  const token = useSearchParams().get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setIsSaving(true);
    setError('');
    try {
      const { data } = await api.post<{ message: string }>('/auth/reset-password', {
        token,
        password,
      });
      setMessage(data.message);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not update your password'));
    } finally {
      setIsSaving(false);
    }
  };

  if (message) return <p className="text-sm text-green-700">{message}</p>;
  if (!token) return <p className="text-sm text-red-600">This reset link is incomplete.</p>;

  return (
    <form onSubmit={handleSubmit}>
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="New Password"
        aria-label="New password"
        autoComplete="new-password"
        minLength={8}
        className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-1"
        required
      />
      <p className="mb-4 text-xs text-gray-500">{PASSWORD_HINT}</p>
      <input
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Confirm New Password"
        aria-label="Confirm new password"
        autoComplete="new-password"
        minLength={8}
        className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-4"
        required
      />
      <button
        type="submit"
        disabled={isSaving}
        className="w-full py-2 rounded-md transition-colors text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {isSaving ? 'Saving...' : 'Save New Password'}
      </button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-16">
      <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Choose a New Password</h1>
        <Suspense>
          <ResetPasswordForm />
        </Suspense>
        <p className="mt-4 text-center">
          <Link href="/login" className="text-purple-600">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
