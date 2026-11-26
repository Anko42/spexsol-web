import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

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

const flat = (o: unknown, p = ''): Record<string, unknown> =>
  o !== null && typeof o === 'object'
    ? Object.assign({}, ...Object.entries(o).map(([k, v]) => flat(v, p ? `${p}.${k}` : k)))
    : { [p]: o }

test('AC-301 home copy has the same keys in en and sk and the new strings', () => {
  const en = json('./locales/en/home.json')
  const sk = json('./locales/sk/home.json')
  const fe = flat(en)
  const fs = flat(sk)
  assert.deepEqual(Object.keys(fs).sort(), Object.keys(fe).sort())
  const paths = [
    'hero.subtitle', 'hero.widget.grow', 'hero.widget.growMeta', 'tags.build', 'tags.grow', 'strip.label',
    ...[0, 1, 2, 3, 4].flatMap((i) => [`strip.items.${i}.title`, `strip.items.${i}.note`]),
    'services.grow.title', 'services.grow.description',
    ...[0, 1, 2, 3].map((i) => `services.grow.deliverables.${i}`),
    'figures.grow.title',
    ...[0, 1, 2, 3].flatMap((i) => [`figures.grow.items.${i}.label`, `figures.grow.items.${i}.status`]),
    'offer.monthly.description', 'services.heading', 'offer.heading', 'contact.title',
  ]
  for (const f of [fe, fs])
    for (const p of paths) assert.ok(typeof f[p] === 'string' && (f[p] as string).trim(), p)
  for (const l of [en, sk]) {
    assert.equal(l.strip?.items?.length, 5)
    assert.equal(l.figures?.grow?.items?.length, 4)
  }
  assert.ok(en.hero.subtitle.includes('AI answers'))
  assert.notEqual(sk.hero.subtitle, en.hero.subtitle)
})

const css = read('../styles/app.css')
const block = (sel: RegExp) => css.match(new RegExp(sel.source + String.raw`\s*\{([^}]*)\}`, 'm'))?.[1] ?? ''
const themes = { light: block(/^:root/), dark: block(/^\.dark/) }
const tokens = ['brand', 'brand-fg', 'brand-muted', 'grow', 'grow-fg', 'grow-soft', 'grow-text']
const hex = (scope: string, name: string) =>
  scope.match(new RegExp(String.raw`--${name}:\s*(#[0-9a-fA-F]{6})\s*;`))?.[1]

test('AC-302 new colours are tokens in light and dark', () => {
  for (const [mode, scope] of Object.entries(themes))
    for (const n of tokens) assert.ok(hex(scope, n), `${mode} --${n}`)
  for (const n of tokens) assert.ok(css.includes(`--color-${n}: var(--${n})`), `--color-${n}`)
  const walk = (d: URL): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(new URL(`${e.name}/`, d)) : e.name.endsWith('.tsx') ? [new URL(e.name, d).pathname] : [],
    )
  for (const f of walk(new URL('../components/site/', import.meta.url)))
    assert.doesNotMatch(readFileSync(f, 'utf8'), /#[0-9a-fA-F]{6}\b/, f)
})

const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

test('AC-303 text on green and amber passes AA', () => {
  const pairs = [
    ['brand-fg', 'brand'], ['brand-muted', 'brand'], ['grow-fg', 'grow'], ['grow-text', 'grow-soft'],
    ['fg', 'grow-soft'], ['fg-muted', 'grow-soft'], ['grow-text', 'surface'], ['grow-text', 'input'],
    ['accent-fg', 'accent'],
  ]
  for (const [mode, scope] of Object.entries(themes))
    for (const [t, s] of pairs) {
      const a = hex(scope, t)
      const b = hex(scope, s)
      assert.ok(a && b, `${mode} ${t}/${s} defined`)
      assert.ok(ratio(a, b) >= 4.5, `${mode} ${t} on ${s}: ${ratio(a, b).toFixed(2)}`)
    }
})

test('AC-304 no new fonts or packages', () => {
  const root = read('../routes/__root.tsx')
  const href =
    'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300..500;1,6..72,300..500&display=swap'
  assert.ok(root.includes(href))
  assert.equal(root.split('fonts.googleapis.com/css2').length - 1, 1)
  assert.ok(!css.includes('@font-face'))
  assert.ok(!css.includes('url(http'))
  const pkg = json('../../package.json')
  assert.equal(Object.keys(pkg.dependencies).length, 23)
  assert.equal(Object.keys(pkg.devDependencies).length, 9)
})
