'use client'

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, errorMessage, UserProfile } from '@/lib/api';
import { DEMO_EMAIL, DEMO_MODE, DEMO_PASSWORD } from '@/lib/config';
import { useUser } from '../components/UserProvider';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [remember, setRemember] = useState(false);
  const router = useRouter();
  const { setUser } = useUser();

  const handleUseDemo = () => {
    setEmailInput(DEMO_EMAIL);
    setPasswordInput(DEMO_PASSWORD);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const { data } = await api.post<{ user: UserProfile }>('/auth/login', {
        email: emailInput.trim(),
        password: passwordInput,
        remember,
      });
      setUser(data.user);
      router.replace('/dashboard');
    } catch (requestError) {
      setError(errorMessage(requestError, 'Login failed'));
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-16">
      <div className="bg-white p-6 sm:p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Login Page</h1>
        
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Enter Email"
            className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-4"
            required
          />
          
          <input
            type="password"
            name="password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder="Enter Password"
            className="w-full bg-gray-100 border text-black border-gray-300 py-2 px-4 rounded-md mb-4"
            required
          />

          {DEMO_MODE && (
            <div className="mb-4">
              <button
                type="button"
                onClick={handleUseDemo}
                className="text-xs text-purple-600 hover:text-purple-800 underline font-medium"
              >
                Fill Demo Student Credentials ({DEMO_EMAIL})
              </button>
            </div>
          )}
          
          <div className="flex items-center justify-between mb-4">
            <label className="flex items-center text-purple-600">
              <input
                type="checkbox"
                name="remember"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="mr-2"
              />
              Remember Me
            </label>
            <Link href="/forgot-password" className="text-purple-600">Forgot Password?</Link>
          </div>
          
          <p className="text-center mb-4">
            Don&apos;t have an account? <Link href="/signup" className="text-green-500">Sign up</Link>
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
            {isLoading ? 'Logging in...' : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}
