'use client'

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, errorMessage, UserProfile } from '@/lib/api';
import { PASSWORD_HINT } from '@/lib/config';
import { useUser } from '../components/UserProvider';

export default function SignupPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { setUser } = useUser();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    const phone = formData.get('phone') as string;

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }

    try {
      const { data } = await api.post<{ user: UserProfile }>('/auth/signup', {
        name,
        email,
        password,
        phone,
      });
      setUser(data.user);
      router.push('/dashboard');
    } catch (requestError) {
      setError(errorMessage(requestError, 'Sign up failed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-16">
      <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Sign Up Page</h1>

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Enter Full Name"
            className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-4"
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Enter Email"
            className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-4"
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="Enter Phone (optional)"
            className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-4"
          />

          <input
            type="password"
            name="password"
            placeholder="Enter Password"
            className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-1"
            minLength={8}
            autoComplete="new-password"
            required
          />
          <p className="mb-4 text-xs text-gray-500">{PASSWORD_HINT}</p>

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-4"
            minLength={8}
            required
          />

          <p className="text-center mb-4">
            Already have an account? <Link href="/login" className="text-green-500">Log in</Link>
          </p>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-2 rounded-md transition-colors ${
              isLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700'
            } text-white`}
          >
            {isLoading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
}
