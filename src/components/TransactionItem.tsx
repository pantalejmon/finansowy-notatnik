import { useState } from 'react'
import type { Transaction } from '../types'
import { CATEGORIES } from '../types'
import { formatCurrency, formatDate } from '../lib/format'

interface TransactionItemProps {
  transaction: Transaction
  onEdit: (updates: Partial<Pick<Transaction, 'amount' | 'description' | 'category'>>) => void
  onDelete: () => void
}

export function TransactionItem({ transaction, onEdit, onDelete }: TransactionItemProps) {
  const isIncome = transaction.amount > 0
  const [editing, setEditing] = useState(false)
  const [editAmount, setEditAmount] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editCategory, setEditCategory] = useState('')

  function startEdit() {
    setEditAmount(Math.abs(transaction.amount).toString())
    setEditDescription(transaction.description)
    setEditCategory(transaction.category ?? '')
    setEditing(true)
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseFloat(editAmount.replace(',', '.'))
    if (!parsed || parsed <= 0 || !editDescription.trim()) {
      return
    }
    const sign = isIncome ? 1 : -1
    onEdit({
      amount: sign * parsed,
      description: editDescription.trim(),
      category: editCategory || undefined,
    })
    setEditing(false)
  }

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        onKeyDown={e => { if (e.key === 'Escape') { setEditing(false) } }}
        className="space-y-2 rounded-xl border border-emerald-500 bg-white p-3 dark:bg-slate-800"
      >
        <input
          autoFocus
          type="text"
          inputMode="decimal"
          value={editAmount}
          onChange={e => setEditAmount(e.target.value)}
          placeholder="Kwota"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
        />
        <input
          type="text"
          value={editDescription}
          onChange={e => setEditDescription(e.target.value)}
          placeholder="Opis"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
        />
        <select
          value={editCategory}
          onChange={e => setEditCategory(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="">Bez kategorii</option>
          {CATEGORIES.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="flex-1 rounded-lg bg-slate-100 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
          >
            Anuluj
          </button>
          <button
            type="submit"
            className="flex-1 rounded-lg bg-emerald-500 py-2 text-sm font-medium text-white transition hover:bg-emerald-600"
          >
            Zapisz
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className="animate-fade-in group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition dark:border-slate-700 dark:bg-slate-800/50">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
          isIncome
            ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400'
            : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'
        }`}
      >
        {isIncome ? '+' : '-'}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-slate-800 dark:text-slate-200">
          {transaction.description}
        </p>
        <p className="text-[10px] leading-tight text-slate-500">
          {formatDate(transaction.createdAt)}
          {transaction.category && (
            <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-400">
              {transaction.category}
            </span>
          )}
        </p>
      </div>
      <span
        className={`shrink-0 font-semibold tabular-nums ${
          isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
        }`}
      >
        {isIncome ? '+' : '-'}{formatCurrency(Math.abs(transaction.amount))}
      </span>
      <div className="flex shrink-0 gap-0.5 opacity-100 lg:opacity-0 lg:transition lg:group-hover:opacity-100">
        <button
          onClick={startEdit}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
          title="Edytuj transakcję"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
          </svg>
        </button>
        <button
          onClick={onDelete}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30"
          title="Usuń transakcję"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          </svg>
        </button>
      </div>
    </div>
  )
}
