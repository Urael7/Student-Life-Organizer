'use client'

import { ChartNoAxesColumn } from 'lucide-react'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import MoneyTabs from '../../components/MoneyTabs'
import { EmptyState, LoadError, PageHeader, Skeleton, Tabs } from '../../components/ui'
import { errorMessage, getCurrentBudget, getSpendingAnalytics, SpendingAnalytics } from '@/lib/api'
import { formatMonth } from '@/lib/dates'
import { formatMoney } from '@/lib/finance'

const PERIODS = [
  { value: '3', label: '3 months' },
  { value: '6', label: '6 months' },
  { value: '12', label: '12 months' },
] as const
type Period = (typeof PERIODS)[number]['value']

function MonthlyChart({ monthly, limit }: { monthly: SpendingAnalytics['monthly']; limit: number }) {
  const [active, setActive] = useState(monthly.length - 1)
  const top = Math.max(...monthly.map((item) => item.amount), limit) * 1.1 || 1
  const selected = monthly[active] ?? monthly[monthly.length - 1]

  return (
    <figure className="panel p-5 sm:p-7">
      <figcaption className="mb-6">
        <h2 className="font-display text-xl font-semibold">Spending by month</h2>
        <p aria-live="polite" className="mt-1 text-muted">
          {formatMonth(selected.month)}: <span className="font-semibold text-ink">{formatMoney(selected.amount)}</span>
        </p>
        {limit > 0 && (
          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <span className="w-6 border-t-2 border-dashed border-line-strong" aria-hidden />
            Your limit, {formatMoney(limit)}
          </p>
        )}
      </figcaption>
      <div className="relative h-56 border-b border-line-strong">
        {limit > 0 && (
          <div className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-line-strong" style={{ bottom: `${(limit / top) * 100}%` }} />
        )}
        <div className="flex h-full items-end">
          {monthly.map((item, index) => (
            <button
              key={item.month}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onClick={() => setActive(index)}
              aria-label={`${formatMonth(item.month)}: ${formatMoney(item.amount)}`}
              className="flex h-full flex-1 items-end justify-center px-1"
            >
              <span
                className={`block w-full max-w-10 rounded-t transition-[height,opacity] duration-500 ${index === active ? 'bg-brand' : 'bg-brand opacity-40'}`}
                style={{ height: `${(item.amount / top) * 100}%`, minHeight: item.amount > 0 ? '3px' : 0 }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2 flex" aria-hidden>
        {monthly.map((item, index) => (
          <span key={item.month} className={`flex-1 text-center text-sm ${index === active ? 'font-semibold' : 'text-muted'} ${monthly.length > 6 && index % 2 === 0 ? 'max-sm:invisible' : ''}`}>
            {formatMonth(item.month).slice(0, 3)}
          </span>
        ))}
      </div>
    </figure>
  )
}

function CategoryChart({ categories }: { categories: SpendingAnalytics['categories'] }) {
  const largest = categories[0]?.amount || 1
  return (
    <section className="panel p-5 sm:p-7">
      <h2 className="mb-5 font-display text-xl font-semibold">Where it went</h2>
      <ul className="space-y-4">
        {categories.map((category) => (
          <li key={category.name}>
            <div className="mb-1.5 flex flex-wrap justify-between gap-x-4">
              <span className="break-words font-semibold">{category.name}</span>
              <span className="tabular-nums text-muted">{formatMoney(category.amount)} ({category.percentage}%)</span>
            </div>
            <div className="h-2.5 rounded-r bg-brand transition-[width] duration-500" style={{ width: `${Math.max((category.amount / largest) * 100, 1)}%` }} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function SpendingPage() {
  const [period, setPeriod] = useState<Period>('3')
  const [analytics, setAnalytics] = useState<SpendingAnalytics | null>(null)
  const [limit, setLimit] = useState(0)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      const [spending, budget] = await Promise.all([getSpendingAnalytics(Number(period)), getCurrentBudget()])
      setAnalytics(spending)
      setLimit(budget.limit)
    } catch (loadError) {
      setError(errorMessage(loadError, 'Your spending could not be loaded.'))
    }
  }, [period])

  useEffect(() => {
    load()
  }, [load])

  const monthly = analytics?.monthly ?? []
  const total = monthly.reduce((sum, item) => sum + item.amount, 0)

  return (
    <>
      <PageHeader title="Money" />
      <MoneyTabs />

      {error && <LoadError message={error} onRetry={load} />}
      {!analytics && !error && <Skeleton />}

      {analytics && !error && (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-lg">
              <span className="font-semibold">{formatMoney(total)}</span>
              <span className="text-muted"> spent, about {formatMoney(total / monthly.length)} a month</span>
            </p>
            <Tabs label="Period" value={period} onChange={setPeriod} options={[...PERIODS]} />
          </div>
          {total === 0 ? (
            <EmptyState icon={ChartNoAxesColumn} title="Nothing spent in this period" action={<Link href="/Transaction" className="btn btn-primary">Go to transactions</Link>}>
              Record your expenses and this page will show them by month and by category.
            </EmptyState>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <MonthlyChart key={monthly.length} monthly={monthly} limit={limit} />
              <CategoryChart categories={analytics.categories} />
            </div>
          )}
        </>
      )}
    </>
  )
}
