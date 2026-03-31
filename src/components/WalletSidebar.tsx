import { useState } from 'react'
import type { Wallet } from '../types'
import { formatCurrency } from '../lib/format'
import { ConfirmDialog } from './ConfirmDialog'

interface WalletSidebarProps {
  wallets: Wallet[]
  activeWalletId: string | null
  onSelect: (id: string) => void
  onCreate: (name: string) => void
  onRename: (id: string, name: string) => void
  onDelete: (id: string) => void
  onClose?: () => void
}

export function WalletSidebar({
  wallets,
  activeWalletId,
  onSelect,
  onCreate,
  onRename,
  onDelete,
  onClose,
}: WalletSidebarProps) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  function handleCreate(e?: React.SyntheticEvent) {
    e?.preventDefault()
    if (!newName.trim()) return
    onCreate(newName.trim())
    setNewName('')
    onClose?.()
  }

  function startRename(wallet: Wallet) {
    setEditingId(wallet.id)
    setEditName(wallet.name)
  }

  function confirmRename() {
    if (editingId && editName.trim()) {
      onRename(editingId, editName.trim())
    }
    setEditingId(null)
  }

  return (
    <>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-700">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Portfele</h2>
          {onClose && (
            <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" /><path d="m6 6 12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto p-2">
          {wallets.map(wallet => {
            const balance = wallet.transactions.reduce((s, t) => s + t.amount, 0)
            const isActive = wallet.id === activeWalletId

            return (
              <div key={wallet.id} className="group">
                {editingId === wallet.id ? (
                  <form
                    onSubmit={e => { e.preventDefault(); confirmRename() }}
                    className="flex gap-1 p-1"
                  >
                    <input
                      autoFocus
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      onBlur={confirmRename}
                      onKeyDown={e => { if (e.key === 'Escape') { setEditingId(null) } }}
                      className="min-w-0 flex-1 rounded-lg border border-emerald-500 bg-white px-2 py-1 text-sm outline-none dark:bg-slate-800"
                    />
                  </form>
                ) : (
                  <button
                    onClick={() => { onSelect(wallet.id); onClose?.() }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{wallet.name}</p>
                      <p className={`text-xs tabular-nums ${balance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                        {formatCurrency(balance)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-0.5 opacity-100 lg:opacity-0 lg:transition lg:group-hover:opacity-100">
                      <button
                        onClick={e => { e.stopPropagation(); startRename(wallet) }}
                        className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        title="Zmień nazwę"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
                        </svg>
                      </button>
                      <button
                        onClick={e => { e.stopPropagation(); setDeleteId(wallet.id) }}
                        className="rounded-lg p-1 text-slate-400 hover:text-red-500"
                        title="Usuń portfel"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <div className="border-t border-slate-200 p-3 dark:border-slate-700">
          <div className="flex gap-2">
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleCreate(e) }}
              placeholder="Nowy portfel..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={handleCreate}
              className="flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-600 active:scale-95"
            >
              <span className="pointer-events-none text-lg leading-none">+</span>
            </button>
          </div>
        </div>
      </div>

      {deleteId && (
        <ConfirmDialog
          message="Czy na pewno chcesz usunąć ten portfel? Wszystkie transakcje zostaną utracone."
          onConfirm={() => { onDelete(deleteId); setDeleteId(null) }}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </>
  )
}
