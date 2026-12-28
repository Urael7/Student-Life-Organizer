'use client'

import Link from 'next/link'
import { useState } from 'react'
import AuthForm from '../../components/AuthForm'
import { Field, formText } from '../../components/ui'
import { api } from '@/lib/api'

export default function ForgotPasswordPage() {
  const [message, setMessage] = useState('')
  const back = <Link href="/login" className="link">Back to log in</Link>

  if (message) {
    return (
      <>
        <h1 className="font-display text-3xl font-bold">Check your email</h1>
        <p className="mb-6 mt-2 text-muted">{message} It works for one hour.</p>
        {back}
      </>
    )
  }

  return (
    <AuthForm
      title="Forgot password"
      intro="Enter your email and we will send you a link to choose a new one."
      submitLabel="Send reset link"
      busyLabel="Sending..."
      footer={back}
      onSubmit={async (data) => {
        const response = await api.post<{ message: string }>('/auth/forgot-password', { email: formText(data, 'email') })
        setMessage(response.data.message)
      }}
    >
      <Field label="Email"><input type="email" name="email" autoComplete="email" required className="input" /></Field>
    </AuthForm>
  )
}
