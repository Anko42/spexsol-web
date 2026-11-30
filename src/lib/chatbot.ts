import type { SupportedLanguage } from '~/i18n/config'

// Mirrors chatbot/ops/packages.json by hand: a price or limit change needs both repos.
export const PACKAGES = [
  { id: 'start', month: 60, year: 600, messages: 1000, badge: true },
  { id: 'business', month: 140, year: 1400, messages: 3000, badge: true },
  { id: 'pro', month: 290, year: 2900, messages: 10000, badge: false },
] as const

export type Plan = (typeof PACKAGES)[number]['id']
export type Period = 'month' | 'year'

// Feature flag, read at build time. Anything but 'on' shows the chatbot as in preparation:
// no buy links, no checkout banner, no comeback form. `?.` because node --test has no import.meta.env.
export const SALES_OPEN = import.meta.env?.VITE_CHATBOT_SALES === 'on'

const CHECKOUT_URL = 'https://chatbot.spexsol.sk/checkout'
export const RETURN_URL = `${CHECKOUT_URL}/return`

export const checkoutUrl = (plan: Plan, period: Period, lang: SupportedLanguage) =>
  `${CHECKOUT_URL}?plan=${plan}&period=${period}&lang=${lang}`

const STATES = ['success', 'cancelled', 'link-sent'] as const
export type CheckoutState = (typeof STATES)[number]

export const parseCheckout = (v: unknown): CheckoutState | undefined =>
  STATES.find((s) => s === v)

export const parsePeriod = (v: unknown): Period => (v === 'year' ? 'year' : 'month')

// Same rule as the billing service's EMAIL_RE. Browsers compile `pattern` with the v flag,
// where a literal '-' in a class must be escaped.
export const EMAIL_PATTERN = '[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}'
