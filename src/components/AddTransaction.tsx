import { useState, useRef, useEffect } from 'react'
import { CATEGORIES } from '../types'

interface AddTransactionProps {
  onAdd: (amount: number, description: string, category?: string) => void
}

export function AddTransaction({ onAdd }: AddTransactionProps) {
  const [open, setOpen] = useState(false)
  const [isExpense, setIsExpense] = useState(true)
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('')
  const amountRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      amountRef.current?.focus()
    }
  }, [open])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseFloat(amount.replace(',', '.'))
    if (!parsed || parsed <= 0 || !description.trim()) {
      return
    }

    onAdd(
      isExpense ? -parsed : parsed,
      description.trim(),
      category || undefined,
    )
    setAmount('')
    setDescription('')
    setCategory('')
    setOpen(false)
  }

  function openAs(expense: boolean) {
    setIsExpense(expense)
    setOpen(true)
  }

  if (!open) {
    return (
      <div className="flex gap-2">
        <button
          onClick={() => openAs(false)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-emerald-200 bg-white py-3 text-sm font-semibold text-emerald-400 transition hover:border-emerald-400 hover:text-emerald-500 active:scale-[0.98] dark:border-emerald-900/50 dark:bg-slate-800/50 dark:hover:border-emerald-500 dark:hover:text-emerald-400"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14" /><path d="M5 12h14" />
          </svg>
          Przychód
        </button>
        <button
          onClick={() => openAs(true)}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-red-200 bg-white py-3 text-sm font-semibold text-red-400 transition hover:border-red-400 hover:text-red-500 active:scale-[0.98] dark:border-red-900/50 dark:bg-slate-800/50 dark:hover:border-red-500 dark:hover:text-red-400"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14" />
          </svg>
          Wydatek
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="animate-fade-in space-y-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setIsExpense(false)}
          className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${
            !isExpense
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600'
          }`}
        >
          + Przychód
        </button>
        <button
          type="button"
          onClick={() => setIsExpense(true)}
          className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${
            isExpense
              ? 'bg-red-500 text-white shadow-md shadow-red-500/25'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600'
          }`}
        >
          - Wydatek
        </button>
      </div>
      <input
        ref={amountRef}
        type="text"
        inputMode="decimal"
        placeholder="Kwota (PLN)"
        value={amount}
        onChange={e => setAmount(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:focus:border-emerald-500"
      />
      <input
        type="text"
        placeholder="Opis transakcji"
        value={description}
        onChange={e => setDescription(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:focus:border-emerald-500"
      />
      <select
        value={category}
        onChange={e => setCategory(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-900 dark:focus:border-emerald-500"
      >
        <option value="">Bez kategorii</option>
        {CATEGORIES.map(cat => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex-1 rounded-xl bg-slate-100 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-slate-600"
        >
          Anuluj
        </button>
        <button
          type="submit"
          className="flex-1 rounded-xl bg-emerald-500 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/25 transition hover:bg-emerald-600 active:scale-[0.98]"
        >
          Dodaj
        </button>
      </div>
    </form>
  )
}
