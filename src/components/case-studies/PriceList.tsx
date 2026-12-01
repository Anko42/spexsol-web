import { Link } from '@tanstack/react-router'
import { Trans, useTranslation } from 'react-i18next'
import { SectionHead } from '~/components/site/SectionHead'
import { useLang } from '~/hooks/useLang'

export function PriceList({ className }: { className?: string }) {
  const lang = useLang()
  const { t } = useTranslation('caseStudies')
  const prices = t('pricing.list.items', { returnObjects: true }) as { price: string }[]

  return (
    <section id="prices" aria-labelledby="prices-title" className={`scroll-mt-24 ${className ?? ''}`}>
      <SectionHead id="prices-title" title={t('pricing.list.title')} description={t('pricing.list.intro')} />
      <dl className="mt-8 border-b border-line">
        {prices.map((p, i) => (
          <div key={i} className="grid grid-cols-1 gap-1 border-t border-line py-3 sm:grid-cols-[1fr_auto] sm:gap-6 sm:px-2">
            <dt className="text-[15px] leading-6 text-fg">
              <Trans
                t={t}
                i18nKey={`pricing.list.items.${i}.name`}
                components={{
                  chatbot: <Link to="/$lang/products/chatbot" hash="pricing" params={{ lang }} className="link-underline font-medium" />,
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
  )
}
