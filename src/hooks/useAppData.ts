import { useState, useEffect, useCallback, useRef } from 'react'
import type { AppData, Wallet, Transaction, RecurringTransaction } from '../types'
import { loadData, saveData } from '../lib/storage'

const DEFAULT_DATA: AppData = {
  wallets: [],
  activeWalletId: null,
  recurringTransactions: [],
}

function generateId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

function processRecurring(data: AppData): AppData {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let changed = false
  let wallets = data.wallets
  const updatedRecurring: RecurringTransaction[] = []

  for (const rec of data.recurringTransactions) {
    let nextDue = new Date(rec.nextDueDate)
    const wallet = wallets.find(w => w.id === rec.walletId)
    if (!wallet) {
      updatedRecurring.push(rec)
      continue
    }

    const newTransactions: Transaction[] = []
    while (nextDue <= today) {
      newTransactions.push({
        id: generateId(),
        amount: rec.amount,
        description: rec.description,
        category: rec.category,
        createdAt: nextDue.toISOString(),
      })

      if (rec.frequency === 'daily') {
        nextDue = new Date(nextDue.getTime() + 86400000)
      } else if (rec.frequency === 'weekly') {
        nextDue = new Date(nextDue.getTime() + 7 * 86400000)
      } else {
        nextDue = new Date(nextDue.getFullYear(), nextDue.getMonth() + 1, nextDue.getDate())
      }
    }

    if (newTransactions.length > 0) {
      changed = true
      wallets = wallets.map(w =>
        w.id === rec.walletId
          ? { ...w, transactions: [...w.transactions, ...newTransactions] }
          : w
      )
    }

    updatedRecurring.push({ ...rec, nextDueDate: nextDue.toISOString() })
  }

  if (changed) {
    return { ...data, wallets, recurringTransactions: updatedRecurring }
  }
  return { ...data, recurringTransactions: updatedRecurring }
}

export function useAppData() {
  const [data, setData] = useState<AppData>(DEFAULT_DATA)
  const [loading, setLoading] = useState(true)
  const initialized = useRef(false)

  useEffect(() => {
    loadData().then(loaded => {
      const processed = processRecurring({ ...DEFAULT_DATA, ...loaded })
      setData(processed)
      setLoading(false)
      initialized.current = true
      if (processed !== loaded) {
        saveData(processed)
      }
    })
  }, [])

  useEffect(() => {
    if (initialized.current) {
      saveData(data)
    }
  }, [data])

  const activeWallet = data.wallets.find(w => w.id === data.activeWalletId) ?? null

  const setActiveWallet = useCallback((id: string | null) => {
    setData(prev => ({ ...prev, activeWalletId: id }))
  }, [])

  const createWallet = useCallback((name: string) => {
    const wallet: Wallet = {
      id: generateId(),
      name,
      transactions: [],
      createdAt: new Date().toISOString(),
    }
    setData(prev => ({
      ...prev,
      wallets: [...prev.wallets, wallet],
      activeWalletId: wallet.id,
    }))
  }, [])

  const renameWallet = useCallback((id: string, name: string) => {
    setData(prev => ({
      ...prev,
      wallets: prev.wallets.map(w => w.id === id ? { ...w, name } : w),
    }))
  }, [])

  const deleteWallet = useCallback((id: string) => {
    setData(prev => {
      const wallets = prev.wallets.filter(w => w.id !== id)
      return {
        ...prev,
        wallets,
        recurringTransactions: prev.recurringTransactions.filter(r => r.walletId !== id),
        activeWalletId: prev.activeWalletId === id
          ? (wallets[0]?.id ?? null)
          : prev.activeWalletId,
      }
    })
  }, [])

  const addTransaction = useCallback((walletId: string, amount: number, description: string, category?: string) => {
    const tx: Transaction = {
      id: generateId(),
      amount,
      description,
      category,
      createdAt: new Date().toISOString(),
    }
    setData(prev => ({
      ...prev,
      wallets: prev.wallets.map(w =>
        w.id === walletId
          ? { ...w, transactions: [...w.transactions, tx] }
          : w
      ),
    }))
  }, [])

  const editTransaction = useCallback((walletId: string, transactionId: string, updates: Partial<Pick<Transaction, 'amount' | 'description' | 'category'>>) => {
    setData(prev => ({
      ...prev,
      wallets: prev.wallets.map(w =>
        w.id === walletId
          ? {
            ...w,
            transactions: w.transactions.map(t =>
              t.id === transactionId ? { ...t, ...updates } : t
            ),
          }
          : w
      ),
    }))
  }, [])

  const deleteTransaction = useCallback((walletId: string, transactionId: string) => {
    setData(prev => ({
      ...prev,
      wallets: prev.wallets.map(w =>
        w.id === walletId
          ? { ...w, transactions: w.transactions.filter(t => t.id !== transactionId) }
          : w
      ),
    }))
  }, [])

  const addRecurring = useCallback((rec: Omit<RecurringTransaction, 'id' | 'createdAt'>) => {
    const recurring: RecurringTransaction = {
      ...rec,
      id: generateId(),
      createdAt: new Date().toISOString(),
    }
    setData(prev => ({
      ...prev,
      recurringTransactions: [...prev.recurringTransactions, recurring],
    }))
  }, [])

  const deleteRecurring = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      recurringTransactions: prev.recurringTransactions.filter(r => r.id !== id),
    }))
  }, [])

  const replaceData = useCallback((newData: AppData) => {
    setData(newData)
  }, [])

  return {
    wallets: data.wallets,
    activeWalletId: data.activeWalletId,
    activeWallet,
    recurringTransactions: data.recurringTransactions,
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
  }
}
