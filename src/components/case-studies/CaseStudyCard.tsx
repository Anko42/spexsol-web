import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import type { CaseStudy } from '~/data/case-studies'
import { useLang } from '~/hooks/useLang'
import { ConceptMark } from './ConceptIllustration'

/** Case study as a hairline list row, same rhythm as ProductCard. Status chip always visible. */
export function CaseStudyCard({ caseStudy }: { caseStudy: CaseStudy }) {
  const lang = useLang()
  const { t } = useTranslation('caseStudies')
  const k = caseStudy.slug

  return (
    <Link
      to="/$lang/case-studies/$slug"
      params={{ lang, slug: caseStudy.slug }}
      className="group grid grid-cols-[2.5rem_1fr_auto] items-start gap-3 border-t border-line py-5 transition-colors hover:bg-card/60 sm:grid-cols-[4rem_1fr_auto_auto] sm:items-center sm:gap-6 sm:px-2"
    >
      <span
        aria-hidden="true"
        className="well flex size-10 items-center justify-center rounded-[12px] sm:size-16 sm:rounded-[16px]"
      >
        <ConceptMark slug={caseStudy.slug} className="size-5 text-fg sm:size-8" />
      </span>
      <div className="min-w-0">
        <h3 className="text-balance text-[18px] font-semibold sm:text-[20px] leading-tight tracking-[-0.02em] text-fg">
          {t(`${k}.name`)}
        </h3>
        <p className="mt-1 md:line-clamp-2 text-[14px] leading-6 text-fg-muted">{t(`${k}.tagline`)}</p>
        <span className="tag mt-2 sm:hidden">{t(`status.${caseStudy.status}`)}</span>
      </div>
      <div className="hidden flex-wrap gap-2 sm:flex">
        <span className="tag">{t(`status.${caseStudy.status}`)}</span>
      </div>
      <span
        aria-hidden="true"
        className="text-[20px] text-fg-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-fg"
      >
        →
      </span>
    </Link>
  )
}
