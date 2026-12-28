'use client'

import { X, type LucideIcon } from 'lucide-react'
import { FormEvent, ReactNode, useEffect, useId, useRef, useState } from 'react'
import { errorMessage } from '@/lib/api'
import { SITE_NAME } from '@/lib/site'
import { useSubjectStyle } from './AppDataProvider'

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | ${SITE_NAME}`
  }, [title])

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 sm:mb-8">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">{title}</h1>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  )
}

const TONES = {
  neutral: 'bg-subtle text-muted',
  brand: 'bg-brand-soft text-brand',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
}
export type Tone = keyof typeof TONES

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold ${TONES[tone]}`}>
      {children}
    </span>
  )
}

export function SubjectTag({ subject }: { subject: string }) {
  const subjectStyle = useSubjectStyle()
  return (
    <span className="inline-flex min-w-0 items-center gap-2 text-sm text-muted">
      <span className="subject-dot h-2.5 w-2.5 shrink-0 rounded-sm" style={subjectStyle(subject)} />
      <span className="min-w-0 break-words">{subject}</span>
    </span>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-muted">{hint}</span>}
    </label>
  )
}

export function Notice({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <p role={tone === 'danger' ? 'alert' : 'status'} className={`rounded-lg px-4 py-3 text-[0.9375rem] font-medium ${TONES[tone]}`}>
      {children}
    </p>
  )
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-danger-soft px-4 py-3 font-medium text-danger">
      {message}
      <button onClick={onRetry} className="btn btn-secondary">Try again</button>
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-line-strong px-5 py-8 sm:px-8 sm:py-10">
      <Icon className="h-7 w-7 text-brand" aria-hidden />
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="max-w-prose text-muted">{children}</p>
      {action}
    </div>
  )
}

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-3">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-16 animate-shimmer rounded-xl bg-subtle" />
      ))}
    </div>
  )
}

export function ProgressBar({ value, tone = 'brand', label }: { value: number; tone?: 'brand' | 'warn' | 'danger'; label: string }) {
  const fill = { brand: 'bg-brand', warn: 'bg-warn-fill', danger: 'bg-danger' }[tone]
  const percent = Math.max(0, Math.min(100, value))
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100} className="h-2.5 overflow-hidden rounded-full bg-subtle">
      <div className={`h-full rounded-full transition-[width] duration-500 ${fill}`} style={{ width: `${percent}%` }} />
    </div>
  )
}

/** A row of choices that filters the list below it. */
export function Tabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string; count?: number }[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-subtle p-1">
      {options.map((option) => (
        <button
          key={option.value}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-9 shrink-0 rounded-md px-3 text-[0.9375rem] font-semibold transition-colors ${
            value === option.value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink'
          }`}
        >
          {option.label}
          {option.count !== undefined && <span className="ml-1.5 font-normal text-muted">{option.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg animate-dialog-in overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-5 text-ink shadow-2xl sm:p-7"
    >
      <h2 id={titleId} className="mb-5 pr-12 font-display text-2xl font-bold">{title}</h2>
      {children}
      <button type="button" onClick={onClose} aria-label="Close" className="btn-icon absolute right-3 top-3 sm:right-5 sm:top-5">
        <X className="h-5 w-5" />
      </button>
    </dialog>
  )
}

/** A dialog around a form. It closes when `onSubmit` succeeds and shows why when it fails. */
export function FormDialog({
  title,
  submitLabel,
  onSubmit,
  onClose,
  onDelete,
  children,
}: {
  title: string
  submitLabel: string
  onSubmit: (data: FormData) => Promise<void>
  onClose: () => void
  onDelete?: () => void
  children: ReactNode
}) {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)
    setError('')
    try {
      await onSubmit(new FormData(event.currentTarget))
      onClose()
    } catch (submitError) {
      setError(
        submitError instanceof FormError
          ? submitError.message
          : errorMessage(submitError, 'Could not save. Check your connection and try again.')
      )
      setIsSaving(false)
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {children}
        {error && <Notice tone="danger">{error}</Notice>}
        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          {onDelete && (
            <button type="button" onClick={onDelete} className="btn btn-danger mr-auto">Delete</button>
          )}
          <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
          <button type="submit" disabled={isSaving} className="btn btn-primary">
            {isSaving ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

/** Thrown by a form's own checks, to show `message` as it is. */
export class FormError extends Error {}

export function formText(data: FormData, name: string): string {
  return String(data.get(name) ?? '').trim()
}
