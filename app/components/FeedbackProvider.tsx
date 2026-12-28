'use client'

import { CheckCircle2, CircleAlert } from 'lucide-react'
import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { Dialog } from './ui'

interface Toast {
  id: number
  message: string
  failed: boolean
}

interface Question {
  title: string
  body: string
  action: string
}

interface FeedbackValue {
  /** Briefly confirms what just happened. */
  notify: (message: string, options?: { failed?: boolean }) => void
  /** Asks before something that cannot be undone. */
  confirm: (question: Question) => Promise<boolean>
}

const FeedbackContext = createContext<FeedbackValue | null>(null)
const TOAST_MS = 4500

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [question, setQuestion] = useState<Question | null>(null)
  const answer = useRef<(value: boolean) => void>(undefined)
  const nextId = useRef(0)

  const notify = useCallback<FeedbackValue['notify']>((message, { failed = false } = {}) => {
    const id = nextId.current++
    setToasts((current) => [...current.slice(-2), { id, message, failed }])
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), TOAST_MS)
  }, [])

  const confirm = useCallback((next: Question) => {
    setQuestion(next)
    return new Promise<boolean>((resolve) => {
      answer.current = resolve
    })
  }, [])

  const close = (value: boolean) => {
    answer.current?.(value)
    setQuestion(null)
  }

  const value = useMemo(() => ({ notify, confirm }), [notify, confirm])

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      {question && (
        <Dialog title={question.title} onClose={() => close(false)}>
          <p className="text-muted">{question.body}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button onClick={() => close(false)} className="btn btn-secondary">Cancel</button>
            <button onClick={() => close(true)} className="btn bg-danger-soft text-danger hover:underline">
              {question.action}
            </button>
          </div>
        </Dialog>
      )}

      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 lg:bottom-6">
        {toasts.map((toast) => (
          <p key={toast.id} className="flex animate-toast-in items-center gap-2.5 rounded-lg bg-ink px-4 py-3 text-[0.9375rem] font-medium text-canvas shadow-xl">
            {toast.failed ? <CircleAlert className="h-5 w-5 shrink-0" /> : <CheckCircle2 className="h-5 w-5 shrink-0" />}
            {toast.message}
          </p>
        ))}
      </div>
    </FeedbackContext.Provider>
  )
}

export function useFeedback() {
  const context = useContext(FeedbackContext)
  if (!context) throw new Error('useFeedback must be used within FeedbackProvider')
  return context
}
