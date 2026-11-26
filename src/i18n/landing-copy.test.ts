import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')
const json = (p: string) => JSON.parse(read(p))

test('AC-002 theme toggle strings exist in en and sk', () => {
  const keys = ['dark', 'light', 'switchToDark', 'switchToLight']
  const en = json('./locales/en/common.json').theme
  const sk = json('./locales/sk/common.json').theme
  for (const t of [en, sk]) {
    assert.deepEqual(Object.keys(t).sort(), keys)
    for (const k of keys) assert.ok(typeof t[k] === 'string' && t[k].trim())
  }
  for (const k of keys) assert.notEqual(sk[k], en[k])
  const src = read('../components/site/ThemeToggle.tsx')
  for (const s of ["'Dark'", "'Light'", 'Switch to']) assert.ok(!src.includes(s), s)
})

test('AC-003 sk hero subtitle is number-neutral and binds s', () => {
  const s: string = json('./locales/sk/home.json').hero.subtitle
  assert.ok(!s.startsWith('Nahradíme ich'))
  assert.match(s, /(?<!\p{L})s \p{L}/u)
  assert.doesNotMatch(s, /(?<!\p{L})s /u)
})

test('AC-004 contact form has no topic select', () => {
  const src = read('../components/site/ContactForm.tsx')
  assert.ok(!src.includes('<select'))
  assert.ok(src.includes('role="radiogroup"'))
})

test('AC-209 topic radiogroup is named by its visible label', () => {
  const src = read('../components/site/ContactForm.tsx')
  const tag = src.match(/<div[^>]*role="radiogroup"[^>]*>/s)?.[0] ?? ''
  const id = tag.match(/aria-labelledby="([^"]+)"/)?.[1]
  assert.ok(id, 'radiogroup has aria-labelledby')
  assert.ok(!tag.includes('aria-label='), 'no separate aria-label')
  assert.ok(src.includes(`<Label id="${id}"`), 'visible Label carries the id')
})
