'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import AuthForm from '../../components/AuthForm'
import { useFeedback } from '../../components/FeedbackProvider'
import { Field, FormError } from '../../components/ui'
import { api } from '@/lib/api'
import { PASSWORD_HINT } from '@/lib/config'

function ResetPasswordForm() {
  const router = useRouter()
  const { notify } = useFeedback()
  const token = useSearchParams().get('token')

  if (!token) {
    return (
      <>
        <h1 className="font-display text-3xl font-bold">This link is incomplete</h1>
        <p className="mb-6 mt-2 text-muted">Open the full link from your email, or ask for a new one.</p>
        <Link href="/forgot-password" className="link">Get a new link</Link>
      </>
    )
  }

  return (
    <AuthForm
      title="Choose a new password"
      submitLabel="Save password"
      busyLabel="Saving..."
      footer={<Link href="/login" className="link">Back to log in</Link>}
      onSubmit={async (data) => {
        const password = String(data.get('password'))
        if (password !== data.get('confirmPassword')) throw new FormError('The two passwords do not match.')
        await api.post('/auth/reset-password', { token, password })
        notify('Password saved. Log in with the new one.')
        router.push('/login')
      }}
    >
      <Field label="New password" hint={PASSWORD_HINT}><input type="password" name="password" autoComplete="new-password" minLength={8} required className="input" /></Field>
      <Field label="Repeat password"><input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} required className="input" /></Field>
    </AuthForm>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  )
}
