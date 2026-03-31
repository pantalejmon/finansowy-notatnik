import { useState } from 'react'
import type { RecurringTransaction, Wallet } from '../types'
import { CATEGORIES } from '../types'
import { formatCurrency } from '../lib/format'

interface RecurringManagerProps {
  wallets: Wallet[]
  activeWalletId: string | null
  recurringTransactions: RecurringTransaction[]
  onAdd: (rec: Omit<RecurringTransaction, 'id' | 'createdAt'>) => void
  onDelete: (id: string) => void
  onClose: () => void
}

const FREQ_LABELS: Record<string, string> = {
  daily: 'Codziennie',
  weekly: 'Co tydzień',
  monthly: 'Co miesiąc',
}

export function RecurringManager({ wallets, activeWalletId, recurringTransactions, onAdd, onDelete, onClose }: RecurringManagerProps) {
  const [isExpense, setIsExpense] = useState(true)
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('monthly')
  const [walletId, setWalletId] = useState(activeWalletId ?? wallets[0]?.id ?? '')

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseFloat(amount.replace(',', '.'))
    if (!parsed || parsed <= 0 || !description.trim() || !walletId) {
      return
    }

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)

    onAdd({
      walletId,
      amount: isExpense ? -parsed : parsed,
      description: description.trim(),
      category: category || undefined,
      frequency,
      nextDueDate: tomorrow.toISOString(),
    })

    setAmount('')
    setDescription('')
    setCategory('')
  }

  const activeRecurring = recurringTransactions.filter(r => r.walletId === walletId)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="animate-fade-in mx-4 flex w-full max-w-lg flex-col rounded-2xl bg-white shadow-xl dark:bg-slate-800"
        onClick={e => e.stopPropagation()}
        onKeyDown={e => { if (e.key === 'Escape') { onClose() } }}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Transakcje cykliczne</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6">
          <form onSubmit={handleAdd} className="space-y-3">
            {wallets.length > 1 && (
              <select
                value={walletId}
                onChange={e => setWalletId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              >
                {wallets.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsExpense(false)}
                className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
                  !isExpense
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                }`}
              >
                + Przychód
              </button>
              <button
                type="button"
                onClick={() => setIsExpense(true)}
                className={`flex-1 rounded-xl py-2 text-sm font-semibold transition ${
                  isExpense
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                }`}
              >
                - Wydatek
              </button>
            </div>

            <input
              type="text"
              inputMode="decimal"
              placeholder="Kwota (PLN)"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />
            <input
              type="text"
              placeholder="Opis"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            />

            <div className="flex gap-2">
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">Bez kategorii</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <select
                value={frequency}
                onChange={e => setFrequency(e.target.value as 'daily' | 'weekly' | 'monthly')}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="daily">Codziennie</option>
                <option value="weekly">Co tydzień</option>
                <option value="monthly">Co miesiąc</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              Dodaj cykliczną
            </button>
          </form>

          {activeRecurring.length > 0 && (
            <div className="mt-6 space-y-2">
              <h3 className="text-sm font-semibold text-slate-500">
                Aktywne ({wallets.find(w => w.id === walletId)?.name})
              </h3>
              {activeRecurring.map(rec => (
                <div
                  key={rec.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-200">
                      {rec.description}
                    </p>
                    <p className="text-xs text-slate-500">
                      {FREQ_LABELS[rec.frequency]}
                      {rec.category && ` \u00B7 ${rec.category}`}
                    </p>
                  </div>
                  <span className={`shrink-0 text-sm font-semibold tabular-nums ${rec.amount > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {rec.amount > 0 ? '+' : '-'}{formatCurrency(Math.abs(rec.amount))}
                  </span>
                  <button
                    onClick={() => onDelete(rec.id)}
                    className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:text-red-500"
                    title="Usuń"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
