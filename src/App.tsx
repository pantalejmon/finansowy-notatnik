import { useState, useEffect } from 'react'
import { useAppData } from './hooks/useAppData'
import { WalletSidebar } from './components/WalletSidebar'
import { WalletView } from './components/WalletView'
import { DataManager } from './components/DataManager'
import { RecurringManager } from './components/RecurringManager'
import { Charts } from './components/Charts'

function App() {
  const {
    wallets,
    activeWalletId,
    activeWallet,
    recurringTransactions,
    loading,
    setActiveWallet,
    createWallet,
    renameWallet,
    deleteWallet,
    addTransaction,
    editTransaction,
    deleteTransaction,
    addRecurring,
    deleteRecurring,
    replaceData,
  } = useAppData()

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showRecurring, setShowRecurring] = useState(false)
  const [showCharts, setShowCharts] = useState(false)
  const [dark, setDark] = useState(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  if (loading) {
    return (
      <div className="flex h-svh items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex h-svh flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-950/80">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            <span className="text-emerald-500">$</span>{' '}
            {activeWallet ? (
              <>
                <span className="hidden lg:inline">Finansowy Notatnik</span>
                <span className="lg:hidden">{activeWallet.name}</span>
              </>
            ) : (
              'Finansowy Notatnik'
            )}
          </h1>
        </div>
        <div className="flex items-center gap-1">
          {activeWallet && (
            <button
              onClick={() => setShowCharts(true)}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Statystyki"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="m7 11 4-4 4 4 5-5" />
              </svg>
            </button>
          )}
          <button
            onClick={() => setShowRecurring(true)}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Transakcje cykliczne"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
            </svg>
          </button>
          <button
            onClick={() => setDark(d => !d)}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            title={dark ? 'Tryb jasny' : 'Tryb ciemny'}
          >
            {dark ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <aside className="hidden h-full w-72 shrink-0 flex-col border-r border-slate-200 bg-slate-50 lg:flex dark:border-slate-700 dark:bg-slate-900">
          <div className="flex-1 overflow-hidden">
            <WalletSidebar
              wallets={wallets}
              activeWalletId={activeWalletId}
              onSelect={setActiveWallet}
              onCreate={createWallet}
              onRename={renameWallet}
              onDelete={deleteWallet}
            />
          </div>
          <div className="border-t border-slate-200 p-3 dark:border-slate-700">
            <DataManager onImport={replaceData} />
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <div className="animate-slide-in absolute inset-y-0 left-0 z-10 flex w-72 flex-col bg-white shadow-xl dark:bg-slate-900">
              <div className="flex-1 overflow-hidden">
                <WalletSidebar
                  wallets={wallets}
                  activeWalletId={activeWalletId}
                  onSelect={setActiveWallet}
                  onCreate={createWallet}
                  onRename={renameWallet}
                  onDelete={deleteWallet}
                  onClose={() => setSidebarOpen(false)}
                />
              </div>
              <div className="border-t border-slate-200 p-3 dark:border-slate-700">
                <DataManager onImport={replaceData} />
              </div>
            </div>
          </div>
        )}

        {/* Main content */}
        <main className="flex flex-1 flex-col overflow-hidden">
          {activeWallet ? (
            <WalletView
              wallet={activeWallet}
              onAddTransaction={(amount, desc, cat) => addTransaction(activeWallet.id, amount, desc, cat)}
              onEditTransaction={(txId, updates) => editTransaction(activeWallet.id, txId, updates)}
              onDeleteTransaction={txId => deleteTransaction(activeWallet.id, txId)}
            />
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
              <span className="text-5xl">&#x1F4B0;</span>
              <h2 className="text-lg font-semibold text-slate-600 dark:text-slate-400">Utwórz swój pierwszy portfel</h2>
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-white shadow-md shadow-emerald-500/25 transition hover:bg-emerald-600 active:scale-95 lg:hidden"
              >
                + Nowy portfel
              </button>
              <p className="hidden text-sm text-slate-500 lg:block">Użyj panelu po lewej, aby dodać nowy portfel</p>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {showRecurring && (
        <RecurringManager
          wallets={wallets}
          activeWalletId={activeWalletId}
          recurringTransactions={recurringTransactions}
          onAdd={addRecurring}
          onDelete={deleteRecurring}
          onClose={() => setShowRecurring(false)}
        />
      )}
      {showCharts && activeWallet && (
        <Charts
          wallet={activeWallet}
          onClose={() => setShowCharts(false)}
        />
      )}
    </div>
  )
}

export default App
