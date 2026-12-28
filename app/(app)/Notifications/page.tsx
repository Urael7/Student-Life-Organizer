'use client'

import { Bell, CheckCheck, CircleAlert, Clock, Info, X } from 'lucide-react'
import { useState } from 'react'
import { useAppData } from '../../components/AppDataProvider'
import { useFeedback } from '../../components/FeedbackProvider'
import { EmptyState, LoadError, PageHeader, Skeleton, Tabs } from '../../components/ui'
import { useList } from '../../components/useList'
import {
  AppNotification, deleteNotification, errorMessage, getNotifications, markAllNotificationsRead, markNotificationRead,
} from '@/lib/api'
import { timeAgo } from '@/lib/dates'

const LOOKS = {
  error: { icon: CircleAlert, className: 'bg-danger-soft text-danger' },
  warning: { icon: Clock, className: 'bg-warn-soft text-warn' },
  success: { icon: CheckCheck, className: 'bg-brand-soft text-brand' },
  info: { icon: Info, className: 'bg-info-soft text-info' },
}

export default function NotificationsPage() {
  const { refreshStats } = useAppData()
  const { notify } = useFeedback()
  const { items, setItems, isLoading, error, reload, put, remove } = useList(getNotifications, 'Your notifications could not be loaded.')
  const [view, setView] = useState<'all' | 'unread'>('all')

  const unread = items.filter((item) => !item.read)
  const visible = view === 'unread' ? unread : items

  const attempt = async (action: () => Promise<void>) => {
    try {
      await action()
      refreshStats()
    } catch (actionError) {
      notify(errorMessage(actionError, 'That did not work. Try again.'), { failed: true })
    }
  }

  const markRead = (item: AppNotification) => attempt(async () => put(await markNotificationRead(item._id)))
  const markAllRead = () =>
    attempt(async () => {
      await markAllNotificationsRead()
      setItems((current) => current.map((item) => ({ ...item, read: true })))
    })
  const dismiss = (item: AppNotification) =>
    attempt(async () => {
      await deleteNotification(item._id)
      remove(item._id)
    })

  return (
    <>
      <PageHeader title="Notifications">
        {unread.length > 0 && (
          <button onClick={markAllRead} className="btn btn-secondary">
            <CheckCheck className="h-5 w-5" aria-hidden />
            Mark all as read
          </button>
        )}
      </PageHeader>

      {error && <LoadError message={error} onRetry={reload} />}
      {isLoading && <Skeleton rows={3} />}

      {!isLoading && !error && items.length === 0 && (
        <EmptyState icon={Bell} title="You are all caught up">
          Reminders appear here two days before an assignment is due, three days before an exam, and when you have spent 80% of your monthly budget.
        </EmptyState>
      )}

      {!isLoading && items.length > 0 && (
        <>
          <div className="mb-5 flex">
            <Tabs
              label="Show"
              value={view}
              onChange={setView}
              options={[
                { value: 'all', label: 'All', count: items.length },
                { value: 'unread', label: 'Unread', count: unread.length },
              ]}
            />
          </div>
          {visible.length === 0 ? (
            <p className="panel px-5 py-8 text-muted">Nothing unread.</p>
          ) : (
            <ul className="panel divide-y divide-line">
              {visible.map((item) => {
                const { icon: Icon, className } = LOOKS[item.type]
                return (
                  <li key={item._id} className="flex items-start gap-4 py-4 pl-4 pr-2 sm:pl-5">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${className}`}><Icon className="h-5 w-5" aria-hidden /></span>
                    <div className="min-w-0 flex-1">
                      <h2 className={`break-words ${item.read ? 'font-medium' : 'font-bold'}`}>
                        {item.title}
                        {!item.read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-brand align-middle"><span className="sr-only">Unread</span></span>}
                      </h2>
                      <p className="break-words text-muted">{item.message}</p>
                      <div className="mt-1 flex min-h-9 flex-wrap items-center gap-x-4 text-sm text-muted">
                        {timeAgo(item.createdAt)}
                        {!item.read && <button onClick={() => markRead(item)} className="link min-h-9">Mark as read</button>}
                      </div>
                    </div>
                    <button onClick={() => dismiss(item)} title="Dismiss" aria-label={`Dismiss ${item.title}`} className="btn-icon"><X className="h-5 w-5" /></button>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}
    </>
  )
}
