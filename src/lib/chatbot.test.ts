import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EMAIL_PATTERN, PACKAGES, RETURN_URL, SALES_OPEN, checkoutUrl, parseCheckout, parsePeriod } from './chatbot.ts'

const products = (l: string) =>
  JSON.parse(readFileSync(new URL(`../i18n/locales/${l}/products.json`, import.meta.url), 'utf8'))

test('AC-811 six buy links per language', () => {
  for (const plan of ['start', 'business', 'pro'] as const)
    for (const period of ['month', 'year'] as const)
      for (const lang of ['en', 'sk'] as const)
        assert.equal(
          checkoutUrl(plan, period, lang),
          `https://chatbot.spexsol.sk/checkout?plan=${plan}&period=${period}&lang=${lang}`,
        )
  assert.equal(RETURN_URL, 'https://chatbot.spexsol.sk/checkout/return')
})

test("AC-821 prices and limits match the owner's decision (replaces AC-812)", () => {
  assert.deepEqual(PACKAGES, [
    { id: 'start', month: 60, year: 600, messages: 1000, badge: true },
    { id: 'business', month: 140, year: 1400, messages: 3000, badge: true },
    { id: 'pro', month: 290, year: 2900, messages: 10000, badge: false },
  ])
  for (const p of PACKAGES) assert.equal(p.year, p.month * 10, p.id)
  assert.equal(parsePeriod('year'), 'year')
  for (const v of ['month', undefined, 'YEAR', ['year']]) assert.equal(parsePeriod(v), 'month', String(v))
})

test('AC-813 three checkout states have copy', () => {
  const states = ['success', 'cancelled', 'link-sent']
  for (const s of states) assert.equal(parseCheckout(s), s)
  for (const l of ['en', 'sk']) {
    const banner = products(l).chatbot?.banner ?? {}
    assert.deepEqual(Object.keys(banner).sort(), [...states].sort(), l)
    for (const s of states) assert.ok(String(banner[s] ?? '').trim(), `${l} ${s}`)
    assert.match(banner['link-sent'] ?? '', /\b30\b/, `${l} link-sent 30`)
  }
  assert.match(products('en').chatbot?.banner?.['link-sent'] ?? '', /^If /)
  assert.match(products('sk').chatbot?.banner?.['link-sent'] ?? '', /^Ak /)
})

test('AC-814 unknown checkout values give no state', () => {
  for (const v of [undefined, '', 'error', 'Success', '<b>', ['success', 'cancelled'], 1])
    assert.equal(parseCheckout(v), undefined, JSON.stringify(v))
})

test('AC-815 email pattern matches the checkout service rule', () => {
  // browsers compile the pattern attribute anchored and with the v flag
  const re = new RegExp(`^(?:${EMAIL_PATTERN})$`, 'v')
  for (const ok of ['a@b.co', 'first.last+tag@sub.company.sk', 'A_B%C-D@x-y.com']) assert.match(ok, re)
  for (const bad of ['a@b', 'a@b.c', 'a b@c.com', '@b.com', 'a@b.c0m', 'a@@b.com']) assert.doesNotMatch(bad, re)
})

test('sales flag is off unless VITE_CHATBOT_SALES=on at build time', () => {
  assert.equal(SALES_OPEN, false)
})
