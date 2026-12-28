'use client'

import { Plus, Search, Wallet } from 'lucide-react'
import { useState } from 'react'
import MoneyTabs from '../../components/MoneyTabs'
import { TransactionList, useTransactions } from '../../components/transactions'
import { EmptyState, LoadError, PageHeader, Skeleton, Tabs } from '../../components/ui'
import { formatMonth } from '@/lib/dates'
import { formatMoney, sumOf } from '@/lib/finance'

export default function TransactionsPage() {
  const { items, isLoading, error, reload, add, edit, dialog } = useTransactions()
  const [type, setType] = useState<'all' | 'expense' | 'income'>('all')
  const [month, setMonth] = useState('')
  const [search, setSearch] = useState('')

  const months = [...new Set(items.map((item) => item.date.slice(0, 7)))].sort().reverse()
  const query = search.trim().toLowerCase()
  const visible = items
    .filter((item) => type === 'all' || item.type === type)
    .filter((item) => item.date.startsWith(month))
    .filter((item) => `${item.description} ${item.category} ${item.paymentMethod}`.toLowerCase().includes(query))
    .sort((a, b) => b.date.localeCompare(a.date))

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
      {isLoading && <Skeleton rows={6} />}

      {!isLoading && !error && items.length === 0 && (
        <EmptyState icon={Wallet} title="No transactions yet" action={<button onClick={add} className="btn btn-primary">Add your first transaction</button>}>
          Record what you spend and receive, and find it again here.
        </EmptyState>
      )}

      {!isLoading && items.length > 0 && (
        <>
          <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
            <Tabs
              label="Type"
              value={type}
              onChange={setType}
              options={[
                { value: 'all', label: 'All' },
                { value: 'expense', label: 'Expenses' },
                { value: 'income', label: 'Income' },
              ]}
            />
            <select value={month} onChange={(event) => setMonth(event.target.value)} aria-label="Month" className="input lg:w-52">
              <option value="">Every month</option>
              {months.map((value) => <option key={value} value={value}>{formatMonth(value)}</option>)}
            </select>
            <div className="relative lg:ml-auto lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-muted" aria-hidden />
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search transactions" aria-label="Search transactions" className="input pl-10" />
            </div>
          </div>
          <p className="mb-3 text-muted">
            {visible.length} {visible.length === 1 ? 'transaction' : 'transactions'}: {formatMoney(sumOf(visible, 'income'))} in, {formatMoney(sumOf(visible, 'expense'))} out
          </p>
          {visible.length > 0 ? <TransactionList items={visible} onEdit={edit} /> : <p className="panel px-5 py-8 text-muted">No transactions match these filters.</p>}
        </>
      )}
      {dialog}
    </>
  )
}
