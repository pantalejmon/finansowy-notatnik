export interface Transaction {
  id: string
  amount: number
  description: string
  category?: string
  createdAt: string
}

export interface RecurringTransaction {
  id: string
  walletId: string
  amount: number
  description: string
  category?: string
  frequency: 'daily' | 'weekly' | 'monthly'
  nextDueDate: string
  createdAt: string
}

export interface Wallet {
  id: string
  name: string
  transactions: Transaction[]
  createdAt: string
}

export interface AppData {
  wallets: Wallet[]
  activeWalletId: string | null
  recurringTransactions: RecurringTransaction[]
}

export const CATEGORIES = [
  'Jedzenie',
  'Transport',
  'Rozrywka',
  'Rachunki',
  'Zdrowie',
  'Zakupy',
  'Edukacja',
  'Praca',
  'Inne',
] as const
