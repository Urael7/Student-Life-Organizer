'use client'

import { Pencil, Plus, Wallet } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useAppData } from '../../components/AppDataProvider'
import { useFeedback } from '../../components/FeedbackProvider'
import MoneyTabs from '../../components/MoneyTabs'
import { TransactionList, useTransactions } from '../../components/transactions'
import {
  EmptyState, Field, FormDialog, FormError, formText, LoadError, PageHeader, ProgressBar, Skeleton,
} from '../../components/ui'
import { CurrentBudget, errorMessage, getCurrentBudget, updateBudgetLimit } from '@/lib/api'
import { formatMonth } from '@/lib/dates'
import { formatMoney, sumOf } from '@/lib/finance'

const RECENT = 6

function LimitForm({ limit, onSaved, onClose }: { limit: number; onSaved: (budget: CurrentBudget) => void; onClose: () => void }) {
  return (
    <FormDialog
      title="Monthly limit"
      submitLabel="Save limit"
      onClose={onClose}
      onSubmit={async (data) => {
        const value = Number(formText(data, 'limit'))
        if (!(value > 0)) throw new FormError('Enter an amount greater than zero.')
        onSaved(await updateBudgetLimit(value))
      }}
    >
      <Field label="Limit (ETB)" hint="You will get a reminder when you have spent 80% of it.">
        <input type="number" name="limit" defaultValue={limit || undefined} step="0.01" min="0.01" inputMode="decimal" required className="input" />
      </Field>
    </FormDialog>
  )
}

export default function BudgetPage() {
  const { refreshStats } = useAppData()
  const { notify } = useFeedback()
  const { items, isLoading, error, reload, add, edit, dialog } = useTransactions()
  const [budget, setBudget] = useState<CurrentBudget | null>(null)
  const [isEditingLimit, setIsEditingLimit] = useState(false)

  useEffect(() => {
    getCurrentBudget()
      .then(setBudget)
      .catch((loadError) => notify(errorMessage(loadError, 'Your budget could not be loaded.'), { failed: true }))
  }, [notify])

  const spent = budget ? sumOf(items, 'expense', budget.month) : 0
  const earned = budget ? sumOf(items, 'income', budget.month) : 0
  const limit = budget?.limit ?? 0
  const percent = limit > 0 ? (spent / limit) * 100 : 0
  const balance = sumOf(items, 'income') - sumOf(items, 'expense')
  const recent = [...items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, RECENT)

  return (
    <>
      <PageHeader title="Money">
        <button onClick={add} className="btn btn-primary">
          <Plus className="h-5 w-5" aria-hidden />
          Add transaction
        </button>
      </PageHeader>
      <MoneyTabs />

      {error && <LoadError message={error} onRetry={reload} />}
      {(isLoading || !budget) && !error && <Skeleton />}

      {!isLoading && budget && !error && (
        <div className="space-y-10">
          <section className="panel p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-muted">Spent in {formatMonth(budget.month)}</h2>
                <p className="mt-1 break-words font-display text-4xl font-bold tabular-nums sm:text-5xl">{formatMoney(spent)}</p>
              </div>
              <button onClick={() => setIsEditingLimit(true)} className="btn btn-secondary">
                <Pencil className="h-4 w-4" aria-hidden />
                {limit > 0 ? 'Change limit' : 'Set a monthly limit'}
              </button>
            </div>
            {limit > 0 && (
              <div className="mt-6">
                <ProgressBar value={percent} tone={percent > 100 ? 'danger' : percent >= 80 ? 'warn' : 'brand'} label="Budget used" />
                <div className="mt-2.5 flex flex-wrap justify-between gap-x-6">
                  <span className={percent > 100 ? 'font-semibold text-danger' : 'font-semibold'}>
                    {percent > 100 ? `${formatMoney(spent - limit)} over your limit` : `${formatMoney(limit - spent)} left`}
                  </span>
                  <span className="text-muted">{Math.round(percent)}% of {formatMoney(limit)}</span>
                </div>
              </div>
            )}
            <dl className="mt-6 grid gap-x-10 gap-y-3 border-t border-line pt-5 sm:flex">
              <div className="flex justify-between gap-3 sm:block">
                <dt className="text-muted">Income this month</dt>
                <dd className="font-semibold tabular-nums">{formatMoney(earned)}</dd>
              </div>
              <div className="flex justify-between gap-3 sm:block">
                <dt className="text-muted">Balance, all time</dt>
                <dd className={`font-semibold tabular-nums ${balance < 0 ? 'text-danger' : ''}`}>{formatMoney(balance)}</dd>
              </div>
            </dl>
          </section>

          {items.length === 0 ? (
            <EmptyState icon={Wallet} title="No transactions yet" action={<button onClick={add} className="btn btn-primary">Add your first transaction</button>}>
              Record what you spend and receive. Your budget and spending charts fill in from here.
            </EmptyState>
          ) : (
            <section>
              <div className="mb-3 flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold">Latest</h2>
                <Link href="/Transaction" className="link inline-flex min-h-11 items-center">All transactions</Link>
              </div>
              <TransactionList items={recent} onEdit={edit} />
            </section>
          )}
        </div>
      )}

      {isEditingLimit && (
        <LimitForm
          limit={limit}
          onClose={() => setIsEditingLimit(false)}
          onSaved={(updated) => {
            setBudget(updated)
            refreshStats()
            notify('Limit saved')
          }}
        />
      )}
      {dialog}
    </>
  )
}
