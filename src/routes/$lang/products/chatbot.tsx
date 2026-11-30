import { Link, createFileRoute } from '@tanstack/react-router'
import { Trans, useTranslation } from 'react-i18next'
import { ProductHero } from '~/components/products/ProductHero'
import { Faq } from '~/components/site/Faq'
import { SectionHead } from '~/components/site/SectionHead'
import { Button, ButtonArrow } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { getProductBySlug } from '~/data/products'
import { useLang } from '~/hooks/useLang'
import {
  EMAIL_PATTERN,
  PACKAGES,
  RETURN_URL,
  SALES_OPEN,
  checkoutUrl,
  parseCheckout,
  parsePeriod,
  type CheckoutState,
} from '~/lib/chatbot'
import { cn } from '~/lib/utils'
import { pageHead } from '~/utils/seo'

export const Route = createFileRoute('/$lang/products/chatbot')({
  // Unknown values become undefined, so no search value ever reaches the page.
  validateSearch: (s: Record<string, unknown>): { checkout?: CheckoutState; period?: 'year' } => ({
    checkout: parseCheckout(s.checkout),
    period: parsePeriod(s.period) === 'year' ? 'year' : undefined,
  }),
  head: ({ params }) =>
    pageHead(params.lang, '/products/chatbot', {
      title: 'products:chatbot.meta.title',
      description: 'products:chatbot.meta.description',
    }),
  component: ChatbotPage,
})

const linkClass = 'link-underline text-fg'
// Stable identity, so React calls it on mount only. The banner is server-rendered, so a live
// region alone may never be announced; moving focus to it makes screen readers read it.
const focusOnMount = (el: HTMLElement | null) => el?.focus()

function ChatbotPage() {
  const { checkout, period: periodParam } = Route.useSearch()
  const period = parsePeriod(periodParam)
  const lang = useLang()
  const { t } = useTranslation('products')
  // the listing entry ships in the same bundle, so it is always there
  const product = getProductBySlug('chatbot')
  if (!product) return null

  const price = new Intl.NumberFormat(lang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
  const features = t('chatbot.features.items', { returnObjects: true }) as Array<{ title: string; body: string }>
  const actions = t('chatbot.actions.items', { returnObjects: true }) as string[]
  const faq = t('chatbot.faq.items', { returnObjects: true }) as Array<{ q: string; a: string }>

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-8 pt-28 sm:px-6 sm:pt-32">
      {!SALES_OPEN && (
        <p className="mb-8 rounded-[16px] bg-surface p-4 text-[15px] leading-6 text-fg shadow-[0_0_0_1px_var(--line)] sm:p-5">
          <Trans
            t={t}
            i18nKey="chatbot.preparing"
            components={{ contact: <Link to="/$lang/contact" params={{ lang }} className={linkClass} /> }}
          />
        </p>
      )}
      {SALES_OPEN && checkout && (
        <p
          role="status"
          tabIndex={-1}
          ref={focusOnMount}
          className={cn(
            'mb-8 rounded-[16px] p-4 text-[15px] leading-6 shadow-[0_0_0_1px_var(--line)] outline-none sm:p-5',
            checkout === 'success' ? 'bg-grow-soft text-grow-text' : 'bg-surface text-fg',
          )}
        >
          {t(`chatbot.banner.${checkout}`)}
        </p>
      )}

      <Link
        to="/$lang/products"
        params={{ lang }}
        className="label inline-flex h-9 items-center gap-2 transition-colors hover:!text-fg"
      >
        <span aria-hidden="true">←</span> {t('backToProducts')}
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-7">
          <ProductHero product={product} />
          <p className="mt-4 text-[17px] leading-7 text-fg">
            <Trans
              t={t}
              i18nKey="chatbot.from"
              values={{ price: price.format(PACKAGES[0].month) }}
              components={{ amount: <span className="font-semibold" /> }}
            />
          </p>
          <div className="mt-8">
            <Button asChild size="lg" variant="accent">
              <a href="#pricing">
                {t('chatbot.cta')}
                <ButtonArrow>↓</ButtonArrow>
              </a>
            </Button>
          </div>
        </div>
        <div className="flex max-w-[68ch] flex-col gap-5 text-[17px] leading-8 text-fg-muted lg:col-span-5 lg:self-center">
          {product.description[lang].split(/\n{2,}/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>

      <section aria-labelledby="features-title" className="mt-24">
        <SectionHead id="features-title" title={t('chatbot.features.title')} />
        <ul className="mt-8 grid grid-cols-1 border-b border-line sm:grid-cols-2 sm:gap-x-6">
          {features.map((f) => (
            <li key={f.title} className="border-t border-line py-5 sm:last:col-span-2">
              <h3 className="text-[17px] font-semibold leading-7 text-fg">{f.title}</h3>
              <p className="mt-2 text-[15px] leading-6 text-fg-muted">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="pricing" aria-labelledby="pricing-title" className="mt-24 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead id="pricing-title" title={t('chatbot.pricing.title')} />
          <div className="flex flex-wrap items-center gap-3">
            <div className="well inline-flex gap-1 !rounded-full p-1">
              {(['month', 'year'] as const).map((p) => (
                <Link
                  key={p}
                  to="/$lang/products/chatbot"
                  params={{ lang }}
                  search={p === 'year' ? { period: 'year' } : {}}
                  hash="pricing"
                  resetScroll={false}
                  // exact: the router's own active mark (which forces aria-current="page")
                  // must not land on "monthly" just because {} is a subset of { period: 'year' }
                  activeOptions={{ exact: true }}
                  aria-current={p === period ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-9 items-center rounded-full px-4 text-[14px] font-medium transition-colors',
                    p === period ? 'bg-fg text-bg' : 'text-fg-muted hover:text-fg',
                  )}
                >
                  {t(`chatbot.pricing.${p}`)}
                </Link>
              ))}
            </div>
            <p className="label">{t('chatbot.pricing.yearNote')}</p>
          </div>
        </div>

        <ul className="well mt-8 grid grid-cols-1 gap-2 !rounded-[22px] p-2 md:grid-cols-3">
          {PACKAGES.map((pkg) => (
            <li
              key={pkg.id}
              className="flex flex-col rounded-[16px] bg-surface p-5 shadow-[0_0_0_1px_var(--line-soft)] sm:p-8"
            >
              <h3 className="text-[24px] font-semibold leading-8 tracking-[-0.02em] text-fg">
                {t(`chatbot.packages.${pkg.id}.name`)}
              </h3>
              <p className="mt-1 text-[15px] leading-6 text-fg-muted md:min-h-12">{t(`chatbot.packages.${pkg.id}.for`)}</p>
              <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
                <span className="text-[36px] font-semibold leading-none tracking-[-0.03em] text-fg">
                  {price.format(pkg[period])}
                </span>
                <span className="label">
                  {t(`chatbot.pricing.${period === 'year' ? 'perYear' : 'perMonth'}`)} · {t('chatbot.pricing.exVat')}
                </span>
              </p>
              <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                <li className="text-[15px] leading-6 text-fg">
                  {t('chatbot.pricing.messages', { n: pkg.messages.toLocaleString(lang) })}
                </li>
                <li className="text-[15px] leading-6 text-fg">
                  {t(`chatbot.pricing.${pkg.badge ? 'badgeOn' : 'badgeOff'}`)}
                </li>
              </ul>
              <div className="mt-8">
                {SALES_OPEN ? (
                  <Button asChild size="lg" variant={pkg.id === 'business' ? 'accent' : 'outline'}>
                    <a href={checkoutUrl(pkg.id, period, lang)}>
                      {t('chatbot.pricing.buy')}
                      <ButtonArrow />
                    </a>
                  </Button>
                ) : (
                  <p className="label inline-flex h-12 items-center">{t('chatbot.pricing.soon')}</p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex max-w-[68ch] flex-col gap-2 text-[15px] leading-6 text-fg-muted">
          <p className="text-fg">{t('chatbot.pricing.terms')}</p>
          <p className="text-fg">
            <Trans
              t={t}
              i18nKey="chatbot.pricing.setup"
              components={{ contact: <Link to="/$lang/contact" params={{ lang }} className={linkClass} /> }}
            />
          </p>
          <p>
            <Trans
              t={t}
              i18nKey="chatbot.pricing.legal"
              components={{
                terms: <Link to="/$lang/chatbot-terms" params={{ lang }} className={linkClass} />,
                dpa: <Link to="/$lang/chatbot-dpa" params={{ lang }} className={linkClass} />,
              }}
            />
          </p>
          <p>
            <Trans
              t={t}
              i18nKey="chatbot.pricing.custom"
              components={{ contact: <Link to="/$lang/contact" params={{ lang }} className={linkClass} /> }}
            />
          </p>
        </div>
      </section>

      <section aria-labelledby="actions-title" className="mt-24">
        <SectionHead id="actions-title" title={t('chatbot.actions.title')} description={t('chatbot.actions.intro')} />
        <ul className="mt-8 grid grid-cols-1 border-b border-line sm:grid-cols-2 sm:gap-x-6">
          {actions.map((a) => (
            <li
              key={a}
              className="border-t border-line py-3 text-[15px] font-medium leading-6 text-fg sm:py-5 sm:text-[17px] sm:font-semibold sm:leading-7 sm:last:col-span-2"
            >
              {a}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex max-w-[68ch] flex-col gap-2 text-[15px] leading-6 text-fg-muted">
          <p className="font-semibold text-fg">{t('chatbot.actions.price')}</p>
          <p>{t('chatbot.actions.timeframe')}</p>
        </div>
        <div className="mt-6 flex flex-col items-start gap-3">
          <Button asChild size="lg" variant="accent">
            <Link to="/$lang/contact" params={{ lang }}>
              {t('chatbot.actions.contact')}
              <ButtonArrow />
            </Link>
          </Button>
          <p className="text-[15px] leading-6 text-fg-muted">{t('chatbot.actions.reply')}</p>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="mt-24">
        <div className="mb-6 lg:mb-8">
          <SectionHead id="faq-title" title={t('chatbot.faq.title')} />
        </div>
        <Faq items={faq} />
      </section>

      {SALES_OPEN && (
        <section aria-labelledby="comeback-title" className="mt-24 max-w-[40rem]">
          <SectionHead
            id="comeback-title"
            title={t('chatbot.comeback.title')}
            description={t('chatbot.comeback.body')}
          />
          {/* Native GET form: the checkout service validates and answers; nothing is sent through this site. */}
          <form method="get" action={RETURN_URL} className="mt-6 flex flex-col gap-2">
            <Label htmlFor="comeback-email">{t('chatbot.comeback.label')}</Label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="comeback-email"
                type="email"
                name="email"
                required
                maxLength={254}
                autoComplete="email"
                pattern={EMAIL_PATTERN}
                placeholder={t('chatbot.comeback.placeholder')}
                aria-describedby="comeback-hint"
                className="user-invalid:shadow-[inset_0_0_0_1px_var(--danger)]"
              />
              <input type="hidden" name="lang" value={lang} />
              <Button type="submit" size="lg" variant="outline">
                {t('chatbot.comeback.submit')}
              </Button>
            </div>
            <p id="comeback-hint" className="label">
              {t('chatbot.comeback.hint')}
            </p>
          </form>
        </section>
      )}
    </div>
  )
}
