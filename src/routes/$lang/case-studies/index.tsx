import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { CaseStudyCard } from '~/components/case-studies/CaseStudyCard'
import { ValueCalculator } from '~/components/case-studies/ValueCalculator'
import { PriceList } from '~/components/case-studies/PriceList'
import { PageHeader } from '~/components/site/PageHeader'
import { SectionHead } from '~/components/site/SectionHead'
import { Button, ButtonArrow } from '~/components/ui/button'
import { caseStudies, type CaseStudyGroup } from '~/data/case-studies'
import { useLang } from '~/hooks/useLang'
import { pageHead } from '~/utils/seo'

export const Route = createFileRoute('/$lang/case-studies/')({
  head: ({ params }) =>
    pageHead(params.lang, '/case-studies', {
      title: 'caseStudies:meta.title',
      description: 'caseStudies:meta.description',
    }),
  component: CaseStudiesIndex,
})

function CaseStudiesIndex() {
  const lang = useLang()
  const { t } = useTranslation('caseStudies')

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6">
      <PageHeader eyebrow={t('eyebrow')} title={t('pageTitle')} subtitle={t('pageSubtitle')}>
        <p className="mt-5 text-[15px]">
          <a href="#prices" className="link-underline font-medium text-fg">
            {t('pricing.list.link')}
          </a>
        </p>
      </PageHeader>
      <section aria-labelledby="live-title">
        <SectionHead id="live-title" title={t('live.title')} description={t('live.intro')} />
        <div className="mt-8">
          <CaseStudyList group="live" />
        </div>
      </section>
      <section aria-labelledby="workflow-title" className="mt-24">
        <SectionHead id="workflow-title" title={t('workflow.title')} description={t('workflow.intro')} />
        <div className="mt-8">
          <CaseStudyList group="workflow" />
        </div>
      </section>
      <section aria-labelledby="ai-title" className="mt-24">
        <SectionHead id="ai-title" title={t('ai.title')} description={t('ai.intro')} />
        <div className="mt-8">
          <CaseStudyList group="ai" />
        </div>
      </section>
      <ValueCalculator />
      <p className="mt-4 text-sm text-fg-muted">{t('disclosure')}</p>
      <PriceList className="mt-24" />
      <div className="mt-10">
        <Button asChild size="lg">
          <Link to="/$lang/contact" params={{ lang }}>
            {t('indexCta')}
            <ButtonArrow />
          </Link>
        </Button>
      </div>
    </div>
  )
}

function CaseStudyList({ group }: { group: CaseStudyGroup }) {
  return (
    <ul className="border-b border-line">
      {caseStudies
        .filter((c) => c.group === group)
        .map((c) => (
          <li key={c.slug}>
            <CaseStudyCard caseStudy={c} />
          </li>
        ))}
    </ul>
  )
}
