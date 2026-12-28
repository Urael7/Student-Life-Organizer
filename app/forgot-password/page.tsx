'use client'

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { api, errorMessage } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSending(true);
    setError('');
    try {
      const { data } = await api.post<{ message: string }>('/auth/forgot-password', { email });
      setMessage(data.message);
    } catch (requestError) {
      setError(errorMessage(requestError, 'Could not send the reset link'));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-16">
      <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-2 text-center">Forgot Password</h1>
        <p className="mb-6 text-center text-sm text-gray-600">
          Enter your email and we&apos;ll send you a link to choose a new password.
        </p>

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        {message ? (
          <p className="mb-4 text-sm text-green-700">{message}</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Email"
              aria-label="Email"
              autoComplete="email"
              className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-4"
              required
            />
            <button
              type="submit"
              disabled={isSending}
              className="w-full py-2 rounded-md transition-colors text-white bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {isSending ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p className="mt-4 text-center">
          <Link href="/login" className="text-purple-600">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
