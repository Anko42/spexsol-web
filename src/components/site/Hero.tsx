import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, ButtonArrow } from '~/components/ui/button'
import { ProjectWidget } from '~/components/site/ProjectWidget'
import { Image } from '@unpic/react'
import { useSplash } from '~/components/site/SplashContext'
import { staggerContainer, staggerItem } from '~/lib/motion-presets'

// Words sit on the faces of a cube that rolls a quarter turn per swap,
// forever. Runs past WCAG 2.2.2's 5s limit, so it ships a pause button.
// The cube has exactly four faces: hero.words must hold four entries.
const SWAP_MS = 3000
// Cube face height; half of it is the distance from the axis to each face.
const FACE_EM = 1.15
const TITLE =
  'text-[clamp(2.5rem,5.5vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em]'
// Rolling word: serif italic on an amber highlight. The pause spacer must share it.
const FACE = 'rounded-lg bg-grow px-2 font-display font-medium italic tracking-tight text-grow-fg'
// Light-outline buttons on the green block.
const ON_BRAND_OUTLINE =
  'bg-transparent text-fg shadow-[inset_0_0_0_1px_var(--brand-muted)] hover:bg-brand-fg/10 hover:shadow-[inset_0_0_0_1px_var(--brand-fg)]'

function useRollingIndex(paused: boolean) {
  const reduce = useReducedMotion()
  // wait for the splash curtain so the first roll isn't missed
  const { done: started } = useSplash()
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (reduce || !started || paused) return
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => i + 1)
    }, SWAP_MS)
    return () => window.clearInterval(id)
  }, [reduce, started, paused])

  return { index, animating: !reduce }
}

export function Hero() {
  const { t } = useTranslation('home')
  const words = t('hero.words', { returnObjects: true }) as string[]
  const [paused, setPaused] = useState(false)
  const { index, animating } = useRollingIndex(paused)
  const face = index % words.length
  const word = words[face]
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), '')

  return (
    <section
      aria-labelledby="hero-title"
      className="grid grid-cols-1 items-center gap-14 pb-10 pt-28 sm:pt-36 lg:grid-cols-12 lg:items-start lg:gap-8 lg:pb-16"
    >
      <motion.div
        initial="hidden"
        animate="visible"
        variants={staggerContainer}
        className="on-brand lg:col-span-7"
      >
        <motion.div variants={staggerItem} className="relative">
          <h1 id="hero-title" className={`${TITLE} text-fg`}>
            <span className="sr-only">{t('hero.titleFull')}</span>
            <span aria-hidden="true">
              {t('hero.titleBefore')}{' '}
              <span
                className="relative block"
                style={{ height: `${FACE_EM}em`, perspective: '10em' }}
              >
                {/* reserves the widest face so the line never jumps */}
                <span className={`invisible ${FACE}`}>
                  {longest}
                  {t('hero.titleAfter')}
                </span>
                <motion.span
                  className="absolute inset-0 [transform-style:preserve-3d]"
                  style={{ transformOrigin: `50% 50% -${FACE_EM / 2}em` }}
                  initial={false}
                  animate={{ rotateX: animating ? index * 90 : 0 }}
                  transition={{ type: 'spring', duration: 0.9, bounce: 0.15 }}
                >
                  {words.map((w, i) => (
                    <motion.span
                      key={w}
                      className="absolute inset-0 flex items-center whitespace-nowrap [backface-visibility:hidden]"
                      style={{
                        transform: `rotateX(${-90 * i}deg)`,
                        transformOrigin: `50% 50% -${FACE_EM / 2}em`,
                      }}
                      initial={false}
                      animate={{ opacity: i === face ? 1 : 0.25 }}
                      transition={{ duration: 0.5 }}
                    >
                      <span className={FACE}>
                        {w}
                        {t('hero.titleAfter')}
                      </span>
                    </motion.span>
                  ))}
                </motion.span>
              </span>
            </span>
          </h1>
          {/* Outside the h1 so it stays out of the heading name; sits right after the rolling word. */}
          {animating && (
            <div
              className={`${TITLE} pointer-events-none absolute inset-x-0 bottom-0 flex items-center whitespace-nowrap`}
              style={{ height: `${FACE_EM}em` }}
            >
              {/* follows the visible word, so the control sits right after it */}
              <span aria-hidden="true" className={`invisible ${FACE}`}>
                {word}
                {t('hero.titleAfter')}
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className={`pointer-events-auto ml-3 ${ON_BRAND_OUTLINE}`}
                onClick={() => setPaused((p) => !p)}
                aria-pressed={paused}
                aria-label={t('hero.pauseAnimation')}
                title={t('hero.pauseAnimation')}
              >
                <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
                  {paused ? (
                    <path d="M5 3.5v9l7-4.5-7-4.5Z" />
                  ) : (
                    <path d="M5 3.5h2v9H5zM9 3.5h2v9H9z" />
                  )}
                </svg>
              </Button>
            </div>
          )}
        </motion.div>

        <motion.p
          variants={staggerItem}
          className="mt-6 max-w-[50ch] text-[17px] leading-7 text-fg-muted sm:text-[18px] sm:leading-8"
        >
          {t('hero.subtitle')}
        </motion.p>

        <motion.div variants={staggerItem} className="mt-9 flex flex-wrap items-center gap-3">
          <Button asChild size="lg" variant="accent" className="bg-brand-fg text-brand hover:bg-brand-fg/90">
            <a href="#contact">
              {t('hero.cta')}
              <ButtonArrow>↓</ButtonArrow>
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className={ON_BRAND_OUTLINE}>
            <a href="#services">{t('hero.ctaSecondary')}</a>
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
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1], delay: 0.25 }}
        // overlaps the green block's bottom edge
        className="relative z-10 -mb-24 lg:col-span-5 lg:-mb-28 lg:self-end"
      >
        <ProjectWidget word={word} />
      </motion.div>
    </section>
  )
}
