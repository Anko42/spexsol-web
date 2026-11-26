import { useTranslation } from 'react-i18next'
import { cn } from '~/lib/utils'

type Item = { title: string; note: string }

// Two build tiles (green), then three grow tiles (amber, fading out).
// [tile, tag, note]
const TILES = [
  ['bg-accent text-accent-fg', '', ''],
  ['bg-accent/15 text-fg', 'text-accent', 'text-fg-muted'],
  ['bg-grow-soft text-fg', 'text-grow-text', 'text-fg-muted'],
  ['bg-grow-soft/70 text-fg', 'text-grow-text', 'text-fg-muted'],
  ['bg-grow-soft/45 text-fg', 'text-grow-text', 'text-fg-muted'],
]

/** "Full picture" strip under the hero: what we build, then how we grow it. */
export function FullPicture() {
  const { t } = useTranslation('home')
  const items = t('strip.items', { returnObjects: true }) as Item[]

  return (
    // mt clears the hero widget that overlaps the green block
    <ul
      aria-label={t('strip.label')}
      className="mt-24 grid overflow-hidden rounded-card ring-1 ring-line md:grid-cols-5"
    >
      {items.map((item, i) => (
        <li key={item.title} className={cn('px-5 py-4', TILES[i][0])}>
          <span className={cn('font-mono text-[11px] font-medium uppercase tracking-wider', TILES[i][1])}>
            {t(i < 2 ? 'tags.build' : 'tags.grow')}
          </span>
          <p className="mt-1 text-[15px] font-semibold">{item.title}</p>
          <p className={cn('text-[13px]', TILES[i][2])}>{item.note}</p>
        </li>
      ))}
    </ul>
  )
}
