import { useMemo } from 'react'
import type { Wallet } from '../types'
import { formatCurrency } from '../lib/format'

interface ChartsProps {
  wallet: Wallet
  onClose: () => void
}

const CATEGORY_COLORS: Record<string, string> = {
  'Jedzenie': '#f59e0b',
  'Transport': '#3b82f6',
  'Rozrywka': '#a855f7',
  'Rachunki': '#ef4444',
  'Zdrowie': '#10b981',
  'Zakupy': '#f97316',
  'Edukacja': '#6366f1',
  'Praca': '#14b8a6',
  'Inne': '#64748b',
}

const FALLBACK_COLOR = '#94a3b8'

function buildSegments(
  data: { label: string; value: number; color: string }[],
  total: number,
  cx: number,
  cy: number,
  radius: number,
  innerRadius: number,
) {
  const result: { label: string; value: number; color: string; path: string; pct: number }[] = []
  let startAngle = -Math.PI / 2

  for (const d of data) {
    const angle = (d.value / total) * 2 * Math.PI
    const endAngle = startAngle + angle
    const largeArc = angle > Math.PI ? 1 : 0

    const x1 = cx + radius * Math.cos(startAngle)
    const y1 = cy + radius * Math.sin(startAngle)
    const x2 = cx + radius * Math.cos(endAngle)
    const y2 = cy + radius * Math.sin(endAngle)
    const ix1 = cx + innerRadius * Math.cos(endAngle)
    const iy1 = cy + innerRadius * Math.sin(endAngle)
    const ix2 = cx + innerRadius * Math.cos(startAngle)
    const iy2 = cy + innerRadius * Math.sin(startAngle)

    const path = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix1} ${iy1}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2} ${iy2}`,
      'Z',
    ].join(' ')

    startAngle = endAngle
    result.push({ ...d, path, pct: Math.round((d.value / total) * 100) })
  }

  return result
}

function DonutChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) {
    return <p className="py-8 text-center text-sm text-slate-500">Brak danych</p>
  }

  const size = 160
  const cx = size / 2
  const cy = size / 2
  const radius = 60
  const innerRadius = 38

  const segments = buildSegments(data, total, cx, cy, radius, innerRadius)

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <svg width={size} height={size} className="shrink-0">
        {segments.map(s => (
          <path key={s.label} d={s.path} fill={s.color} />
        ))}
        <text x={cx} y={cy - 4} textAnchor="middle" className="fill-slate-800 text-xs font-bold dark:fill-slate-200">
          {formatCurrency(total)}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" className="fill-slate-500 text-[10px]">
          wydatki
        </text>
      </svg>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {segments.map(s => (
          <div key={s.label} className="flex items-center gap-2 text-sm">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: s.color }} />
            <span className="text-slate-700 dark:text-slate-300">{s.label}</span>
            <span className="text-slate-500">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function BalanceTrend({ wallet }: { wallet: Wallet }) {
  const points = useMemo(() => {
    const sorted = [...wallet.transactions].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    if (sorted.length === 0) {
      return []
    }

    let balance = 0
    return sorted.map(tx => {
      balance += tx.amount
      return { date: new Date(tx.createdAt), balance }
    })
  }, [wallet.transactions])

  if (points.length < 2) {
    return <p className="py-8 text-center text-sm text-slate-500">Za mało transakcji do wykresu trendu</p>
  }

  const width = 400
  const height = 150
  const pad = { top: 20, right: 10, bottom: 24, left: 60 }
  const chartW = width - pad.left - pad.right
  const chartH = height - pad.top - pad.bottom

  const minBal = Math.min(...points.map(p => p.balance))
  const maxBal = Math.max(...points.map(p => p.balance))
  const range = maxBal - minBal || 1
  const minT = points[0].date.getTime()
  const maxT = points[points.length - 1].date.getTime()
  const timeRange = maxT - minT || 1

  const x = (t: number) => pad.left + ((t - minT) / timeRange) * chartW
  const y = (b: number) => pad.top + chartH - ((b - minBal) / range) * chartH

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(p.date.getTime())} ${y(p.balance)}`)
    .join(' ')

  const areaD = pathD +
    ` L ${x(maxT)} ${pad.top + chartH} L ${x(minT)} ${pad.top + chartH} Z`

  const yTicks = [minBal, minBal + range / 2, maxBal]

  const dateFormatter = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' })

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>

      {yTicks.map(tick => (
        <g key={tick}>
          <line
            x1={pad.left} y1={y(tick)}
            x2={width - pad.right} y2={y(tick)}
            stroke="currentColor" strokeOpacity="0.1"
          />
          <text x={pad.left - 6} y={y(tick) + 4} textAnchor="end" className="fill-slate-500 text-[9px]">
            {Math.round(tick)}
          </text>
        </g>
      ))}

      <text x={pad.left} y={height - 2} className="fill-slate-500 text-[9px]">
        {dateFormatter.format(points[0].date)}
      </text>
      <text x={width - pad.right} y={height - 2} textAnchor="end" className="fill-slate-500 text-[9px]">
        {dateFormatter.format(points[points.length - 1].date)}
      </text>

      <path d={areaD} fill="url(#areaGrad)" />
      <path d={pathD} fill="none" stroke="#10b981" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function Charts({ wallet, onClose }: ChartsProps) {
  const categoryData = useMemo(() => {
    const map = new Map<string, number>()
    for (const tx of wallet.transactions) {
      if (tx.amount < 0) {
        const cat = tx.category || 'Inne'
        map.set(cat, (map.get(cat) ?? 0) + Math.abs(tx.amount))
      }
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({
        label,
        value,
        color: CATEGORY_COLORS[label] ?? FALLBACK_COLOR,
      }))
  }, [wallet.transactions])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="animate-fade-in mx-4 flex w-full max-w-xl flex-col rounded-2xl bg-white shadow-xl dark:bg-slate-800"
        onClick={e => e.stopPropagation()}
        onKeyDown={e => { if (e.key === 'Escape') { onClose() } }}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Statystyki — {wallet.name}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6">
          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-500">Wydatki wg kategorii</h3>
            <DonutChart data={categoryData} />
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-500">Trend salda</h3>
            <BalanceTrend wallet={wallet} />
          </section>
        </div>
      </div>
    </div>
  )
}
