// RED stub: typed exports with wrong values, replaced in the next commit.
export type Plan = 'start' | 'business' | 'pro'
export type Period = 'month' | 'year'
export type CheckoutState = 'success' | 'cancelled' | 'link-sent'

export const PACKAGES: ReadonlyArray<{ id: Plan; month: number; year: number; messages: number; badge: boolean }> = []
export const RETURN_URL: string = ''
export const checkoutUrl = (_plan: Plan, _period: Period, _lang: string): string => ''
export const parseCheckout = (_v: unknown): CheckoutState | undefined => 'success'
export const parsePeriod = (_v: unknown): Period => 'year'
