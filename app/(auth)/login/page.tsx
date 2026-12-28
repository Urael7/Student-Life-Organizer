'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import AuthForm from '../../components/AuthForm'
import { Field, formText } from '../../components/ui'
import { useUser } from '../../components/UserProvider'
import { api, UserProfile } from '@/lib/api'
import { DEMO_EMAIL, DEMO_MODE, DEMO_PASSWORD } from '@/lib/config'

export default function LoginPage() {
  const router = useRouter()
  const { setUser } = useUser()
  const email = useRef<HTMLInputElement>(null)
  const password = useRef<HTMLInputElement>(null)

  const handleSubmit = async (data: FormData) => {
    const response = await api.post<{ user: UserProfile }>('/auth/login', {
      email: formText(data, 'email'),
      password: String(data.get('password')),
      remember: data.has('remember'),
    })
    setUser(response.data.user)
    router.replace('/dashboard')
  }

  const fillDemo = () => {
    if (email.current) email.current.value = DEMO_EMAIL
    if (password.current) password.current.value = DEMO_PASSWORD
  }

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      busyLabel="Logging in..."
      onSubmit={handleSubmit}
      footer={<>New here? <Link href="/signup" className="link">Create an account</Link></>}
    >
      <Field label="Email"><input ref={email} type="email" name="email" autoComplete="email" required className="input" /></Field>
      <Field label="Password"><input ref={password} type="password" name="password" autoComplete="current-password" required className="input" /></Field>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5">
          <input type="checkbox" name="remember" className="h-5 w-5 accent-[rgb(var(--brand))]" />
          Keep me logged in
        </label>
        <Link href="/forgot-password" className="link inline-flex min-h-11 items-center">Forgot password?</Link>
      </div>
      {DEMO_MODE && <button type="button" onClick={fillDemo} className="btn btn-secondary w-full">Use the demo account</button>}
    </AuthForm>
  )
}
