'use client'

import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { useCallback, useState } from 'react'
import {
  ApiTransaction, createTransaction, deleteTransaction, errorMessage, getTransactions, updateTransaction,
} from '@/lib/api'
import { formatDate, todayIn } from '@/lib/dates'
import { formatMoney } from '@/lib/finance'
import { useAppData } from './AppDataProvider'
import { useFeedback } from './FeedbackProvider'
import { Badge, Field, FormDialog, FormError, formText } from './ui'
import { useList } from './useList'

const CATEGORIES = [
  'Food', 'Transportation', 'Housing', 'Shopping', 'Education', 'Health', 'Entertainment', 'Allowance', 'Salary', 'Freelance', 'Other',
]
const PAYMENT_METHODS = ['Cash', 'Telebirr', 'CBE Birr', 'Bank transfer', 'Card']

function TransactionForm({ transaction, onSaved, onClose, onDelete }: {
  transaction?: ApiTransaction
  onSaved: (transaction: ApiTransaction) => void
  onClose: () => void
  onDelete: () => void
}) {
  const handleSubmit = async (data: FormData) => {
    const amount = Number(formText(data, 'amount'))
    if (!(amount > 0)) throw new FormError('Enter an amount greater than zero.')
    const values = {
      description: formText(data, 'description'),
      amount,
      type: formText(data, 'type') as ApiTransaction['type'],
      category: formText(data, 'category'),
      date: formText(data, 'date'),
      status: formText(data, 'status') as ApiTransaction['status'],
      paymentMethod: formText(data, 'paymentMethod'),
      reference: transaction?.reference ?? '',
    }
    onSaved(transaction ? await updateTransaction(transaction._id, values) : await createTransaction(values))
  }

  return (
    <FormDialog
      title={transaction ? 'Edit transaction' : 'Add transaction'}
      submitLabel={transaction ? 'Save changes' : 'Add transaction'}
      onSubmit={handleSubmit}
      onClose={onClose}
      onDelete={transaction && onDelete}
    >
      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Type</legend>
        <div className="grid grid-cols-2 gap-2">
          {(['expense', 'income'] as const).map((type) => (
            <label key={type} className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-line-strong font-semibold capitalize text-muted has-[:checked]:border-brand has-[:checked]:bg-brand-soft has-[:checked]:text-brand has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand">
              <input type="radio" name="type" value={type} defaultChecked={(transaction?.type ?? 'expense') === type} className="sr-only" />
              {type}
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Description"><input name="description" defaultValue={transaction?.description} placeholder="Lunch at the campus cafe" maxLength={200} required className="input" /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Amount (ETB)"><input type="number" name="amount" defaultValue={transaction?.amount} step="0.01" min="0.01" inputMode="decimal" required className="input" /></Field>
        <Field label="Date"><input type="date" name="date" defaultValue={transaction?.date ?? todayIn()} required className="input" /></Field>
      </div>
      <Field label="Category">
        <input name="category" defaultValue={transaction?.category ?? 'Food'} list="categories" maxLength={100} required className="input" />
      </Field>
      <datalist id="categories">{CATEGORIES.map((category) => <option key={category} value={category} />)}</datalist>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Paid with">
          <input name="paymentMethod" defaultValue={transaction?.paymentMethod ?? 'Cash'} list="payment-methods" maxLength={100} className="input" />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={transaction?.status ?? 'completed'} className="input">
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </Field>
      </div>
      <datalist id="payment-methods">{PAYMENT_METHODS.map((method) => <option key={method} value={method} />)}</datalist>
    </FormDialog>
  )
}

/** Loads the transactions and owns the dialog that adds, edits and deletes them. */
export function useTransactions() {
  const list = useList(getTransactions, 'Your transactions could not be loaded.')
  const { refreshStats } = useAppData()
  const { notify, confirm } = useFeedback()
  const [editing, setEditing] = useState<ApiTransaction | 'new' | null>(null)
  const add = useCallback(() => setEditing('new'), [])

  const handleDelete = async (transaction: ApiTransaction) => {
    const confirmed = await confirm({
      title: 'Delete this transaction?',
      body: `"${transaction.description}" will be removed and your totals will change.`,
      action: 'Delete transaction',
    })
    if (!confirmed) return
    try {
      await deleteTransaction(transaction._id)
      setEditing(null)
      list.remove(transaction._id)
      refreshStats()
      notify('Transaction deleted')
    } catch (deleteError) {
      notify(errorMessage(deleteError, 'Could not delete the transaction.'), { failed: true })
    }
  }

  const dialog = editing && (
    <TransactionForm
      transaction={editing === 'new' ? undefined : editing}
      onSaved={(transaction) => {
        list.put(transaction)
        refreshStats()
        notify(editing === 'new' ? 'Transaction added' : 'Changes saved')
      }}
      onClose={() => setEditing(null)}
      onDelete={() => editing !== 'new' && handleDelete(editing)}
    />
  )

  return { ...list, add, edit: setEditing, dialog }
}

export function TransactionList({ items, onEdit }: { items: ApiTransaction[]; onEdit: (transaction: ApiTransaction) => void }) {
  return (
    <ul className="panel divide-y divide-line">
      {items.map((transaction) => {
        const isIncome = transaction.type === 'income'
        const Icon = isIncome ? ArrowDownLeft : ArrowUpRight
        return (
          <li key={transaction._id}>
            <button
              onClick={() => onEdit(transaction)}
              aria-label={`Edit ${transaction.description}, ${transaction.type} of ${formatMoney(transaction.amount)}`}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-subtle sm:gap-4 sm:px-5"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${isIncome ? 'bg-brand-soft text-brand' : 'bg-subtle text-muted'}`}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block break-words font-semibold">{transaction.description}</span>
                <span className="block text-sm text-muted">
                  {transaction.category}, {formatDate(transaction.date)}
                  {transaction.paymentMethod && <span className="hidden sm:inline">, {transaction.paymentMethod}</span>}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <span className={`font-semibold tabular-nums ${transaction.status === 'failed' ? 'text-muted line-through' : isIncome ? 'text-brand' : ''}`}>
                  {isIncome ? '+' : '-'}{formatMoney(transaction.amount)}
                </span>
                {transaction.status === 'pending' && <Badge tone="warn">Pending</Badge>}
                {transaction.status === 'failed' && <Badge tone="danger">Failed</Badge>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
