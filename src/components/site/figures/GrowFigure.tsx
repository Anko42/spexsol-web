import { useTranslation } from 'react-i18next'

type Row = { label: string; status: string }

/** Monthly review checklist. No numbers: it shows what gets looked at, not results. */
export function GrowFigure() {
  const { t } = useTranslation('home')
  const rows = t('figures.grow.items', { returnObjects: true }) as Row[]
  return (
    <div aria-hidden="true" className="flex h-full w-full items-center p-4 sm:p-6">
      <div className="w-full overflow-hidden rounded-field border border-line bg-surface">
        <div className="border-b border-line px-3 py-1.5 font-mono text-[11px] text-fg-muted">
          {t('figures.grow.title')}
        </div>
        <ul className="divide-y divide-line-soft">
          {rows.map((row) => (
            <li key={row.label} className="flex items-center gap-3 px-3 py-2.5">
              <span className="size-1.5 shrink-0 rounded-full bg-grow" />
              <span className="min-w-0 flex-1 truncate text-[13px] text-fg">{row.label}</span>
              <span className="shrink-0 font-mono text-[11px] text-grow-text">{row.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
