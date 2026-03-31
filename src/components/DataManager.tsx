import { useRef, useState } from 'react'
import type { AppData } from '../types'
import { exportData, importData } from '../lib/storage'

interface DataManagerProps {
  onImport: (data: AppData) => void
}

export function DataManager({ onImport }: DataManagerProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleExport() {
    setError('')
    setSuccess('')
    const json = await exportData()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `finansowy-notatnik-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setSuccess('Dane wyeksportowane')
    setTimeout(() => setSuccess(''), 2000)
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    setError('')
    setSuccess('')
    const file = e.target.files?.[0]
    if (!file) {
      return
    }

    try {
      const text = await file.text()
      const data = await importData(text)
      onImport(data)
      setSuccess('Dane zaimportowane')
      setTimeout(() => setSuccess(''), 2000)
    } catch {
      setError('Nieprawidłowy plik z danymi')
    }

    if (fileRef.current) {
      fileRef.current.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button
          onClick={handleExport}
          className="flex-1 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
        >
          Eksportuj dane
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="flex-1 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
        >
          Importuj dane
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
      </div>
      {error && <p className="text-center text-xs text-red-500">{error}</p>}
      {success && <p className="text-center text-xs text-emerald-500">{success}</p>}
    </div>
  )
}
