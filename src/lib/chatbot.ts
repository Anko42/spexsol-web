// Mirrors chatbot/ops/packages.json by hand: a price or limit change needs both repos.
export const PACKAGES = [
  { id: 'start', month: 49, year: 490, messages: 1000, badge: true },
  { id: 'business', month: 119, year: 1190, messages: 3000, badge: true },
  { id: 'pro', month: 249, year: 2490, messages: 10000, badge: false },
] as const

export type Plan = (typeof PACKAGES)[number]['id']
export type Period = 'month' | 'year'

const CHECKOUT_URL = 'https://chatbot.spexsol.sk/checkout'
export const RETURN_URL = `${CHECKOUT_URL}/return`

export const checkoutUrl = (plan: Plan, period: Period, lang: string) =>
  `${CHECKOUT_URL}?plan=${plan}&period=${period}&lang=${lang}`

const STATES = ['success', 'cancelled', 'link-sent'] as const
export type CheckoutState = (typeof STATES)[number]

export const parseCheckout = (v: unknown): CheckoutState | undefined =>
  STATES.find((s) => s === v)

export const parsePeriod = (v: unknown): Period => (v === 'year' ? 'year' : 'month')

// RED stub, real pattern in the next commit
export const EMAIL_PATTERN = ''
