import { motion } from 'motion/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Button, ButtonArrow } from '~/components/ui/button'
import { Image } from '@unpic/react'
import { heroProof } from '~/data/case-studies'
import { useLang } from '~/hooks/useLang'
import { staggerContainer, staggerItem } from '~/lib/motion-presets'

const MONO = 'font-mono text-[11px] font-medium uppercase tracking-wider text-fg-muted'

export function Hero() {
  const { t } = useTranslation(['home', 'caseStudies', 'common'])
  const lang = useLang()

  return (
    <motion.section
      aria-labelledby="hero-title"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="grid grid-cols-1 gap-10 pb-10 pt-24 sm:pt-32 lg:grid-cols-12 lg:items-end lg:gap-8 lg:pb-14"
    >
      <div className="lg:col-span-7">
        <motion.h1
          variants={staggerItem}
          id="hero-title"
          className="text-balance text-[clamp(2.25rem,5.5vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-fg"
        >
          {t('hero.title')}
        </motion.h1>
        <motion.p
          variants={staggerItem}
          className="mt-6 max-w-[50ch] text-[17px] leading-7 text-fg-muted sm:text-[18px] sm:leading-8"
        >
          {t('hero.subtitle')}
        </motion.p>
        <motion.div variants={staggerItem} className="mt-9">
          <Button asChild size="lg" variant="accent">
            <a href="#contact">
              {t('hero.cta')}
              <ButtonArrow>↓</ButtonArrow>
            </a>
          </Button>
        </motion.div>
        <motion.div variants={staggerItem} className="mt-6 flex items-center gap-3">
          <Image
            src="/andrej.png"
            alt=""
            width={64}
            height={64}
            className="size-8 rounded-full border border-line object-cover object-top"
          />
          <p className="label">
            <span className="text-fg">{t('ceo.name')}</span> · {t('ceo.role')}
            <span className="max-sm:hidden"> · </span>
            <span className="block sm:inline">{t('hero.note')}</span>
          </p>
        </motion.div>
      </div>

      <motion.div variants={staggerItem} className="lg:col-span-5">
        <p id="hero-proof" className={MONO}>
          {t('common:nav.caseStudies')}
        </p>
        <ul aria-labelledby="hero-proof" className="mt-3 border-b border-line">
          {heroProof.map((c) => {
            const live = c.status === 'production'
            return (
              <li key={c.slug}>
                <Link
                  to="/$lang/case-studies/$slug"
                  params={{ lang, slug: c.slug }}
                  className="group grid grid-cols-[1fr_auto] items-center gap-4 border-t border-line py-4"
                >
                  <span className="min-w-0">
                    <span className={`${MONO} flex items-center gap-2`}>
                      {live && <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />}
                      {t(`caseStudies:status.${c.status}`)}
                    </span>
                    <span
                      className={`mt-1 block font-semibold text-fg ${live ? 'text-[18px]' : 'text-[15px]'}`}
                    >
                      {t(`caseStudies:${c.slug}.name`)}
                    </span>
                    {live && (
                      <span className="mt-1 block text-[14px] leading-6 text-fg-muted">
                        {t(`caseStudies:${c.slug}.tagline`)}
                      </span>
                    )}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-fg-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-fg"
                  >
                    →
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
        <Link
          to="/$lang/case-studies"
          params={{ lang }}
          className="link-underline mt-6 inline-block text-[15px] font-medium text-fg"
        >
          {t('work.all')} <span aria-hidden="true">→</span>
        </Link>
      </motion.div>
    </motion.section>
  )
}
