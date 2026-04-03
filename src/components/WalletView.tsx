import { useMemo, useState } from 'react'
import type { Wallet, Transaction } from '../types'
import { CATEGORIES } from '../types'
import { formatCurrency } from '../lib/format'
import { AddTransaction } from './AddTransaction'
import { TransactionItem } from './TransactionItem'
import { EmptyState } from './EmptyState'

interface WalletViewProps {
  wallet: Wallet
  onAddTransaction: (amount: number, description: string, category?: string) => void
  onEditTransaction: (transactionId: string, updates: Partial<Pick<Transaction, 'amount' | 'description' | 'category'>>) => void
  onDeleteTransaction: (transactionId: string) => void
}

export function WalletView({ wallet, onAddTransaction, onEditTransaction, onDeleteTransaction }: WalletViewProps) {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')
  const [filterCategory, setFilterCategory] = useState('')

  const balance = useMemo(
    () => wallet.transactions.reduce((sum, t) => sum + t.amount, 0),
    [wallet.transactions]
  )

  const filtered = useMemo(() => {
    let txs = wallet.transactions

    if (search) {
      const q = search.toLowerCase()
      txs = txs.filter(t => t.description.toLowerCase().includes(q))
    }

    if (filterType === 'income') {
      txs = txs.filter(t => t.amount > 0)
    } else if (filterType === 'expense') {
      txs = txs.filter(t => t.amount < 0)
    }

    if (filterCategory) {
      txs = txs.filter(t => t.category === filterCategory)
    }

    return [...txs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [wallet.transactions, search, filterType, filterCategory])

  const usedCategories = useMemo(() => {
    const cats = new Set(wallet.transactions.map(t => t.category).filter(Boolean))
    return CATEGORIES.filter(c => cats.has(c))
  }, [wallet.transactions])

  const hasFilters = search || filterType !== 'all' || filterCategory

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="space-y-3 p-4 pb-0">
        <AddTransaction onAdd={onAddTransaction} />

        {wallet.transactions.length > 0 && (
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Szukaj transakcji..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800 dark:focus:border-emerald-500"
            />
            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={e => setFilterType(e.target.value as 'all' | 'income' | 'expense')}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="all">Wszystkie</option>
                <option value="income">Przychody</option>
                <option value="expense">Wydatki</option>
              </select>
              {usedCategories.length > 0 && (
                <select
                  value={filterCategory}
                  onChange={e => setFilterCategory(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="">Wszystkie kategorie</option>
                  {usedCategories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={hasFilters ? '🔍' : '📝'}
            title={hasFilters ? 'Brak wyników' : 'Brak transakcji'}
            subtitle={hasFilters ? 'Spróbuj zmienić filtry' : 'Dodaj pierwszą transakcję powyżej'}
          />
        ) : (
          filtered.map(tx => (
            <TransactionItem
              key={tx.id}
              transaction={tx}
              onEdit={updates => onEditTransaction(tx.id, updates)}
              onDelete={() => onDeleteTransaction(tx.id)}
            />
          ))
        )}
      </div>

      <div className="sticky bottom-0 border-t border-slate-200 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/80">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">Saldo</span>
          <span
            className={`text-xl font-bold tabular-nums ${
              balance >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-500 dark:text-red-400'
            }`}
          >
            {formatCurrency(balance)}
          </span>
        </div>
      </div>
    </div>
  )
}
