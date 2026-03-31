interface EmptyStateProps {
  icon: string
  title: string
  subtitle?: string
}

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="text-5xl">{icon}</span>
      <h2 className="text-lg font-semibold text-slate-600 dark:text-slate-400">{title}</h2>
      {subtitle && <p className="text-sm text-slate-500 dark:text-slate-500">{subtitle}</p>}
    </div>
  )
}
