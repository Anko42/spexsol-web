import { useTranslation } from 'react-i18next'
import { cn } from '~/lib/utils'

type Item = { title: string; note: string }

/** "Full picture" strip under the hero: what we build (2), then how we grow it (3). */
export function FullPicture() {
  const { t } = useTranslation('home')
  const items = t('strip.items', { returnObjects: true }) as Item[]
  const groups = [
    { id: 'strip-build', tag: t('tags.build'), items: items.slice(0, 2), bg: 'bg-surface', fg: 'text-accent' },
    { id: 'strip-grow', tag: t('tags.grow'), items: items.slice(2), bg: 'bg-grow-soft', fg: 'text-grow-text' },
  ]

  return (
    <div
      aria-label={t('strip.label')}
      role="group"
      className="grid overflow-hidden rounded-card ring-1 ring-line md:grid-cols-[2fr_3fr]"
    >
      {groups.map((g) => (
        <div key={g.id} className={cn('px-4 py-3 sm:px-5 sm:py-4', g.bg)}>
          <p id={g.id} className={cn('tag border-transparent px-0', g.fg)}>
            {g.tag}
          </p>
          <ul aria-labelledby={g.id} className="mt-1 md:flex md:gap-8">
            {g.items.map((item) => (
              <li key={item.title} className="flex flex-wrap items-baseline gap-x-2 md:block">
                <span className="text-[15px] font-semibold leading-5 text-fg md:block">{item.title}</span>
                <span className="text-[13px] leading-5 text-fg-muted md:block">{item.note}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
