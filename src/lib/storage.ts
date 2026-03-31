import { openDB, type IDBPDatabase } from 'idb'
import type { AppData } from '../types'

const DB_NAME = 'finansowy-notatnik'
const DB_VERSION = 1
const STORE_NAME = 'appdata'
const DATA_KEY = 'main'

const DEFAULT_DATA: AppData = {
  wallets: [],
  activeWalletId: null,
  recurringTransactions: [],
}

let dbPromise: Promise<IDBPDatabase> | null = null

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME)
        }
      },
    })
  }
  return dbPromise
}

export async function loadData(): Promise<AppData> {
  try {
    const db = await getDb()
    const data = await db.get(STORE_NAME, DATA_KEY)
    if (!data) {
      return migrateFromLocalStorage()
    }
    return { ...DEFAULT_DATA, ...data }
  } catch {
    return DEFAULT_DATA
  }
}

export async function saveData(data: AppData): Promise<void> {
  const db = await getDb()
  await db.put(STORE_NAME, data, DATA_KEY)
}

function migrateFromLocalStorage(): AppData {
  try {
    const raw = localStorage.getItem('finansowy-notatnik-data')
    if (!raw) {
      return DEFAULT_DATA
    }
    const parsed = JSON.parse(raw)
    const data: AppData = { ...DEFAULT_DATA, ...parsed }
    saveData(data)
    localStorage.removeItem('finansowy-notatnik-data')
    return data
  } catch {
    return DEFAULT_DATA
  }
}

export async function exportData(): Promise<string> {
  const data = await loadData()
  return JSON.stringify(data, null, 2)
}

export async function importData(json: string): Promise<AppData> {
  const parsed = JSON.parse(json)
  if (!parsed.wallets || !Array.isArray(parsed.wallets)) {
    throw new Error('Nieprawidłowy format danych')
  }
  const data: AppData = { ...DEFAULT_DATA, ...parsed }
  await saveData(data)
  return data
}
