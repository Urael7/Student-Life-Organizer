'use client'

import { FormEvent, ReactNode, useState } from 'react'
import { errorMessage } from '@/lib/api'
import { FormError, Notice } from './ui'

/** The heading, form, error and submit button shared by the signed-out pages. */
export default function AuthForm({ title, intro, submitLabel, busyLabel, onSubmit, children, footer }: {
  title: string
  intro?: string
  submitLabel: string
  busyLabel: string
  onSubmit: (data: FormData) => Promise<void>
  children: ReactNode
  footer: ReactNode
}) {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsBusy(true)
    setError('')
    try {
      await onSubmit(new FormData(event.currentTarget))
    } catch (submitError) {
      setError(
        submitError instanceof FormError
          ? submitError.message
          : errorMessage(submitError, 'Could not reach UniMate. Check your connection and try again.')
      )
      setIsBusy(false)
    }
  }

  return (
    <>
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      {intro && <p className="mt-2 text-muted">{intro}</p>}
      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        {children}
        {error && <Notice tone="danger">{error}</Notice>}
        <button type="submit" disabled={isBusy} className="btn btn-primary w-full">{isBusy ? busyLabel : submitLabel}</button>
      </form>
      <p className="mt-6 text-muted">{footer}</p>
    </>
  )
}
