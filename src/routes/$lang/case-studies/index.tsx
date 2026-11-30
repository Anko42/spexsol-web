import { Link, createFileRoute } from '@tanstack/react-router'
import { Trans, useTranslation } from 'react-i18next'
import { CaseStudyCard } from '~/components/case-studies/CaseStudyCard'
import { ValueCalculator } from '~/components/case-studies/ValueCalculator'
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
  const prices = t('pricing.list.items', { returnObjects: true }) as { price: string }[]

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6">
      <PageHeader eyebrow={t('eyebrow')} title={t('pageTitle')} subtitle={t('pageSubtitle')} />
      <section aria-labelledby="prices-title">
        <SectionHead id="prices-title" title={t('pricing.list.title')} description={t('pricing.list.intro')} />
        <dl className="mt-8 border-b border-line">
          {prices.map((p, i) => (
            <div key={i} className="grid grid-cols-1 gap-1 border-t border-line py-3 sm:grid-cols-[1fr_auto] sm:gap-6 sm:px-2">
              <dt className="text-[15px] leading-6 text-fg">
                <Trans
                  t={t}
                  i18nKey={`pricing.list.items.${i}.name`}
                  components={{
                    chatbot: <Link to="/$lang/products/chatbot" params={{ lang }} className="link-underline font-medium" />,
                    jarvis: (
                      <Link
                        to="/$lang/case-studies/$slug"
                        params={{ lang, slug: 'jarvis' }}
                        className="link-underline font-medium"
                      />
                    ),
                  }}
                />
              </dt>
              <dd className="text-[15px] font-medium leading-6 tabular-nums text-fg sm:text-right">{p.price}</dd>
            </div>
          ))}
        </dl>
        <p className="label mt-4">{t('pricing.list.timeframe')}</p>
        <p className="label mt-1">{t('pricing.exVat')}</p>
      </section>
      <section aria-labelledby="live-title" className="mt-24">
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
