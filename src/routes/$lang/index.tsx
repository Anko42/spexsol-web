import { pageHead } from '~/utils/seo'
import { Link, createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Hero } from '~/components/site/Hero'
import { FullPicture } from '~/components/site/FullPicture'
import { ContactSection } from '~/components/site/ContactSection'
import { SectionHead } from '~/components/site/SectionHead'
import { ServicesShowcase } from '~/components/site/ServicesShowcase'
import { Offer } from '~/components/site/Offer'
import { Faq } from '~/components/site/Faq'
import { ProductCard } from '~/components/products/ProductCard'
import { useLang } from '~/hooks/useLang'
import { products } from '~/data/products'
import { CaseStudyCard } from '~/components/case-studies/CaseStudyCard'
import { caseStudies } from '~/data/case-studies'

export const Route = createFileRoute('/$lang/')({
  head: ({ params }) =>
    pageHead(params.lang, '', {
      title: 'common:meta.home.title',
      description: 'common:meta.home.description',
    }),
  component: Home,
})

function Home() {
  const { t } = useTranslation('home')
  const lang = useLang()

  return (
    <>
      <div className="rounded-b-shell bg-brand">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <Hero />
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <FullPicture />

        <section
          id="services"
          aria-labelledby="services-title"
          // inset dark band: the nested .dark scope swaps the tokens in light mode too
          className="dark mt-16 scroll-mt-24 rounded-shell bg-surface px-4 py-12 text-fg ring-1 ring-line sm:px-8 lg:mt-24 lg:p-12"
        >
          <div className="mb-8 lg:mb-10">
            <SectionHead
              id="services-title"
              title={t('services.heading')}
              description={t('services.lead')}
            />
          </div>
          <ServicesShowcase />
        </section>

        {/* Work: shown once there is something to show */}
        {(products.length > 0 || caseStudies.length > 0) && (
          <section aria-labelledby="work-title" className="py-16 lg:py-24">
            <SectionHead
              id="work-title"
              title={t('work.title')}
              description={t('work.subtitle')}
            />
            <ul className="mt-8 border-b border-line">
              {products.map((product) => (
                <li key={product.slug}>
                  <ProductCard product={product} />
                </li>
              ))}
              {caseStudies.slice(0, 3).map((c) => (
                <li key={c.slug}>
                  <CaseStudyCard caseStudy={c} />
                </li>
              ))}
            </ul>
            <Link
              to="/$lang/case-studies"
              params={{ lang }}
              className="link-underline mt-8 inline-block text-[15px] font-medium text-fg"
            >
              {t('work.all')} <span aria-hidden="true">→</span>
            </Link>
          </section>
        )}

        <section id="offer" aria-labelledby="offer-title" className="scroll-mt-24 pt-16 pb-8 lg:pt-24 lg:pb-12">
          <div className="mb-8 lg:mb-10">
            <SectionHead
              id="offer-title"
              title={t('offer.heading')}
              description={t('offer.lead')}
            />
          </div>
          <Offer />
        </section>

        <section aria-labelledby="faq-title" className="py-8 lg:py-12">
          <div className="mb-6 lg:mb-8">
            <SectionHead id="faq-title" title={t('faq.heading')} />
          </div>
          <Faq />
        </section>

        <section
          id="contact"
          aria-labelledby="contact-title"
          className="mb-8 mt-8 scroll-mt-24 rounded-shell bg-brand px-4 py-10 sm:px-8 lg:mt-12 lg:p-12"
        >
          <ContactSection />
        </section>
      </div>
    </>
  )
}
