import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import * as cs from '../data/case-studies.ts'
import { collaborations } from '../data/collaborations.ts'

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

test('AC-503 sk hero binds single-letter prepositions (replaces AC-003)', () => {
  const { title, subtitle } = json('./locales/sk/home.json').hero
  for (const v of [title, subtitle]) {
    assert.equal(typeof v, 'string')
    assert.doesNotMatch(v, /(?<!\p{L})[kosuvz] /iu, v)
  }
  assert.ok(!subtitle.startsWith('Nahradíme ich'))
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
    'hero.subtitle', 'tags.build', 'tags.grow', 'strip.label',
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
  assert.notEqual(sk.hero.subtitle, en.hero.subtitle)
})

const css = read('../styles/app.css')
const walk = (d: URL, ext: string[]): string[] =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? walk(new URL(`${e.name}/`, d), ext)
      : ext.some((x) => e.name.endsWith(x)) ? [new URL(e.name, d).pathname] : [],
  )
const block = (sel: RegExp) => css.match(new RegExp(sel.source + String.raw`\s*\{([^}]*)\}`, 'm'))?.[1] ?? ''
const themes = { light: block(/^:root/), dark: block(/^\.dark/) }
const tokens = ['brand', 'brand-fg', 'brand-muted', 'grow', 'grow-fg', 'grow-soft', 'grow-text']
const hex = (scope: string, name: string) =>
  scope.match(new RegExp(String.raw`--${name}:\s*(#[0-9a-fA-F]{6})\s*;`))?.[1]

test('AC-302 new colours are tokens in light and dark', () => {
  for (const [mode, scope] of Object.entries(themes))
    for (const n of tokens) assert.ok(hex(scope, n), `${mode} --${n}`)
  for (const n of tokens) assert.ok(css.includes(`--color-${n}: var(--${n})`), `--color-${n}`)
  for (const f of walk(new URL('../components/site/', import.meta.url), ['.tsx']))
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

test('AC-402 only Geist and Geist Mono are loaded, no new packages (supersedes AC-304)', () => {
  const root = read('../routes/__root.tsx')
  const href =
    'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap'
  assert.ok(root.includes(href))
  assert.ok(!root.includes('Newsreader'))
  assert.equal(root.split('fonts.googleapis.com/css2').length - 1, 1)
  assert.ok(!css.includes('@font-face'))
  assert.ok(!css.includes('url(http'))
  const pkg = json('../../package.json')
  assert.equal(Object.keys(pkg.dependencies).length, 23)
  assert.equal(Object.keys(pkg.devDependencies).length, 9)
})

const srcDir = new URL('../', import.meta.url)

test('AC-401 no serif or italic in site UI', () => {
  for (const f of walk(srcDir, ['.tsx', '.css', '.json'])) {
    const s = readFileSync(f, 'utf8')
    assert.ok(!s.includes('Newsreader'), `${f} Newsreader`)
    assert.ok(!s.includes('font-display'), `${f} font-display`)
    assert.doesNotMatch(s, /<\/?i[\s>]/, `${f} <i>`)
  }
  assert.doesNotMatch(css, /(?<!sans-)serif/)
  for (const f of walk(srcDir, ['.tsx', '.css']))
    assert.doesNotMatch(readFileSync(f, 'utf8'), /(?<![\w-])italic\b/, `${f} italic`)
})

test('AC-403 home copy has no italic markers and the same keys', () => {
  const en = json('./locales/en/home.json')
  const sk = json('./locales/sk/home.json')
  const fe = flat(en)
  const fs = flat(sk)
  assert.deepEqual(Object.keys(fs).sort(), Object.keys(fe).sort())
  for (const f of [fe, fs])
    for (const [k, v] of Object.entries(f))
      if (typeof v === 'string') assert.doesNotMatch(v, /<\/?i>/, k)
  assert.equal(en.services.heading, 'What we do')
  assert.equal(en.offer.heading, 'Ways to work with us')
  assert.equal(en.contact.title, 'Start a conversation')
  assert.equal(sk.services.heading, 'Čo robíme')
  assert.equal(sk.offer.heading, 'Ako môžeme spolupracovať')
  assert.equal(sk.contact.title, 'Ozvite sa')
})

test('AC-404 landing, header and footer use one type scale', () => {
  const scale = new Set([11, 12, 13, 14, 15, 17, 18, 24])
  const site = new URL('../components/site/', import.meta.url)
  const files = [
    ...readdirSync(site)
      .filter((n) => n.endsWith('.tsx') && n !== 'Splash.tsx')
      .map((n) => new URL(n, site).pathname),
    new URL('../routes/$lang/index.tsx', import.meta.url).pathname,
  ]
  const bad = files.flatMap((f) =>
    [...readFileSync(f, 'utf8').matchAll(/text-\[(\d+(?:\.\d+)?)px\]/g)]
      .filter((m) => !scale.has(Number(m[1])))
      .map((m) => `${f.split('/src/')[1]}: ${m[1]}px`),
  )
  assert.deepEqual(bad, [])
})

const heroSrc = () => read('../components/site/Hero.tsx')
const heroKeys = ['cta', 'note', 'subtitle', 'title']

test('AC-501 hero copy is four static strings in en and sk', () => {
  const en = json('./locales/en/home.json')
  const sk = json('./locales/sk/home.json')
  assert.deepEqual(Object.keys(flat(sk)).sort(), Object.keys(flat(en)).sort())
  const src = heroSrc()
  for (const l of [en, sk]) {
    assert.deepEqual(Object.keys(l.hero).sort(), heroKeys)
    for (const k of heroKeys) assert.ok(typeof l.hero[k] === 'string' && l.hero[k].trim(), k)
    assert.ok(l.hero.title.length <= 36, l.hero.title)
    assert.ok(Math.max(...l.hero.title.split(/\s+/).map((w: string) => w.length)) <= 13, l.hero.title)
    assert.doesNotMatch(l.hero.subtitle, /make sure|ahead of|o krok vpredu|postaráme/i)
  }
  for (const k of heroKeys) assert.ok(src.includes(`hero.${k}`), `Hero.tsx uses hero.${k}`)
  for (const f of walk(srcDir, ['.tsx']))
    for (const m of readFileSync(f, 'utf8').matchAll(/'(?:home:)?hero\.([\w.]+)'/g))
      assert.ok(heroKeys.includes(m[1]), `${f}: hero.${m[1]}`)
  for (const k of ['title', 'subtitle']) assert.notEqual(sk.hero[k], en.hero[k])
})

test('AC-502 hero proof comes from the work list', () => {
  const proof = (cs as { heroProof?: cs.CaseStudy[] }).heroProof ?? []
  assert.ok(proof.length >= 2 && proof.length <= 4, `length ${proof.length}`)
  for (const p of proof) assert.ok(cs.caseStudies.includes(p), p.slug)
  assert.equal(new Set(proof.map((p) => p.slug)).size, proof.length)
  assert.equal(proof[0]?.status, 'production')
  for (const l of ['en', 'sk']) {
    const c = json(`./locales/${l}/caseStudies.json`)
    for (const p of proof) {
      for (const k of ['name', 'tagline']) assert.ok(c[p.slug]?.[k]?.trim(), `${l} ${p.slug}.${k}`)
      assert.ok(c.status?.[p.status]?.trim(), `${l} status.${p.status}`)
    }
  }
  for (const r of ['$slug.tsx', 'index.tsx'])
    assert.ok(existsSync(new URL(`../routes/$lang/case-studies/${r}`, import.meta.url)), r)
  const src = heroSrc()
  assert.ok(src.includes('heroProof'))
  assert.ok(src.includes('to="/$lang/case-studies/$slug"'))
  for (const c of cs.caseStudies)
    for (const q of [`'${c.slug}'`, `"${c.slug}"`]) assert.ok(!src.includes(q), q)
})

test('AC-504 no rolling word, widget or green hero block', () => {
  assert.ok(!existsSync(new URL('../components/site/ProjectWidget.tsx', import.meta.url)))
  for (const f of walk(srcDir, ['.tsx', '.json'])) {
    const s = readFileSync(f, 'utf8')
    for (const x of ['ProjectWidget', 'pauseAnimation', 'titleBefore', '"replaces"'])
      assert.ok(!s.includes(x), `${f}: ${x}`)
  }
  const src = heroSrc()
  for (const x of ['setInterval', 'rotateX', 'useState', 'bg-grow', 'on-brand', 'aria-pressed'])
    assert.ok(!src.includes(x), `Hero.tsx: ${x}`)
  assert.ok(!read('../routes/$lang/index.tsx').includes('rounded-b-shell'))
})

const src = (p: string) => {
  const u = new URL(p, import.meta.url)
  return existsSync(u) ? readFileSync(u, 'utf8') : ''
}
const tsx = (d: string) => walk(new URL(d, import.meta.url), ['.tsx'])

test('AC-601 one tag style for mono labels', () => {
  const body = css.match(/(?:@utility tag|\.tag)\s*\{([^}]*)\}/)?.[1] ?? ''
  for (const x of ['var(--font-mono)', '11px', 'uppercase', '0.06em', '3px']) assert.ok(body.includes(x), `tag ${x}`)
  const users = [
    '../components/case-studies/CaseStudyCard.tsx', '../components/products/ProductChips.tsx',
    '../routes/$lang/case-studies/$slug.tsx', '../components/site/ServicesShowcase.tsx',
    '../components/site/FullPicture.tsx', '../components/site/Offer.tsx', '../components/site/Hero.tsx',
  ]
  for (const p of users) assert.match(src(p), /["'` ]tag["'` ]/, p)
  for (const f of tsx('../')) {
    const s = readFileSync(f, 'utf8')
    assert.ok(!s.includes('tagClass'), `${f}: tagClass`)
    if (f.includes('/components/site/figures/') || f.endsWith('ConceptIllustration.tsx')) continue
    for (const l of s.split('\n'))
      assert.ok(!(l.includes('font-mono') && l.includes('uppercase')), `${f}: ${l.trim()}`)
  }
  assert.ok(!src('../components/site/Offer.tsx').includes('eyebrow'), 'Offer.tsx eyebrow')
})

test('AC-602 studio card links are sans and the card stacks', () => {
  const s = src('../components/site/CeoCard.tsx')
  assert.ok(!s.includes('font-mono'), 'font-mono')
  assert.ok(s.includes('flex-col'), 'flex-col')
  assert.ok(s.includes('sm:flex-row'), 'sm:flex-row')
})

test('AC-603 wordmark has one tracking in splash, header, footer', () => {
  const sets = ['Splash', 'SiteHeader', 'SiteFooter'].map((n) => {
    const lines = src(`../components/site/${n}.tsx`).split('\n').filter((l) => l.includes('font-mono font-medium'))
    assert.equal(lines.length, 1, `${n}: one wordmark line`)
    const t = [...(lines[0] ?? '').matchAll(/tracking-\S+?(?=["'` ]|$)/g)].map((m) => m[0]).sort()
    for (const x of t) assert.ok(!x.startsWith('tracking-[-') && !/^tracking-tight(er)?$/.test(x), `${n}: ${x}`)
    return t
  })
  assert.deepEqual(sets[1], sets[0], 'header = splash')
  assert.deepEqual(sets[2], sets[0], 'footer = splash')
})

test('AC-604 strip is two flat groups', () => {
  const s = src('../components/site/FullPicture.tsx')
  for (const x of ['tags.build', 'tags.grow', 'slice(0, 2)', 'strip.label']) assert.ok(s.includes(x), x)
  assert.doesNotMatch(s, /TILES|grid-cols-5|bg-grow-soft\/|bg-accent\/\d/)
  for (const l of ['en', 'sk']) assert.equal(json(`./locales/${l}/home.json`).strip.items.length, 5)
})

test('AC-605 offer CTA labels fit a 320px card', () => {
  const en = json('./locales/en/home.json').offer
  const sk = json('./locales/sk/home.json').offer
  for (const k of ['fixed', 'monthly']) {
    for (const l of [en, sk]) {
      const v = l[k].cta
      assert.ok(typeof v === 'string' && v.length >= 1 && v.length <= 19, `${k}.cta "${v}" (${v?.length})`)
    }
    assert.notEqual(sk[k].cta, en[k].cta)
  }
})

test('AC-606 dark-mode services band has an edge', () => {
  assert.match(css, /\.dark \.band\s*\{[^}]*--tw-ring-color/)
  const idx = src('../routes/$lang/index.tsx')
  const tag = idx.match(/<section[^>]*id="services"[^>]*>/s)?.[0] ?? ''
  const cls = tag.match(/className=(?:"([^"]*)"|\{[^}]*\})/s)?.[0] ?? ''
  assert.match(cls, /\bband\b/, 'band')
  assert.match(cls, /\bring-1\b/, 'ring-1')
})

test('AC-609 mobile header has one settings button reusing the switchers', () => {
  const en = json('./locales/en/common.json')
  const sk = json('./locales/sk/common.json')
  assert.equal(en.settings, 'Settings')
  assert.equal(sk.settings, 'Nastavenia')
  assert.deepEqual(Object.keys(flat(sk)).sort(), Object.keys(flat(en)).sort())
  const s = src('../components/site/SettingsMenu.tsx')
  for (const x of ['aria-expanded', 'aria-controls', 'Escape', '.focus()', "'settings'", '<LangSwitcher', '<ThemeToggle', 'sm:hidden'])
    assert.ok(s.includes(x), `SettingsMenu ${x}`)
  for (const x of ['localStorage', 'navigate', 'classList', 'popover']) assert.ok(!s.includes(x), `SettingsMenu ${x}`)
  const h = src('../components/site/SiteHeader.tsx')
  assert.ok(h.includes('<SettingsMenu'), '<SettingsMenu')
  assert.ok(h.includes('hidden items-center gap-1 sm:flex'), 'desktop wrapper')
  for (const f of tsx('../components/')) {
    const c = readFileSync(f, 'utf8')
    if (c.includes('language_switch')) assert.ok(f.endsWith('LangSwitcher.tsx'), `${f}: language_switch`)
    if (c.includes("setItem('theme'")) assert.ok(f.endsWith('ThemeToggle.tsx'), `${f}: setItem theme`)
  }
})

const NS = ['common', 'contact', 'home', 'products', 'caseStudies']
const sp = (s: string) => s.replaceAll(' ', ' ')
const loc = (l: string, n: string) => json(`./locales/${l}/${n}.json`)
const strings = (o: unknown) =>
  Object.entries(flat(o)).filter((e): e is [string, string] => typeof e[1] === 'string')

test('AC-701 four blocking errors are fixed', () => {
  assert.ok(sp(loc('en', 'common').footer?.company?.legal ?? '').includes('Company ID: 57004196 · Tax ID: 2122528089'))
  const en = loc('en', 'caseStudies')
  const sk = loc('sk', 'caseStudies')
  assert.equal(sp(en.pageTitle ?? ''), 'Solution examples for everyday business tasks')
  assert.equal(sp(sk.pageTitle ?? ''), 'Príklady riešení pre každodenné firemné úlohy')
  assert.equal(sp(en['sales-assistant']?.principles?.items?.[0] ?? ''), 'AI does not set prices or make contractual commitments on its own.')
  assert.equal(sp(sk['sales-assistant']?.principles?.items?.[0] ?? ''), 'AI samostatne neurčuje ceny ani neprijíma zmluvné záväzky.')
  assert.ok(sp(sk.stockflow?.intro ?? '').includes('zapisujú'))
})

test('AC-702 retired wording is gone', () => {
  const retired = [
    'Less admin. More time for work that matters.', 'Menej ručnej práce. Viac času na to podstatné.',
    'VAT ID: 2122528089', 'Jarvis', 'typed registry', 'executor', 'Vykonávač', 'Podnet',
  ]
  for (const l of ['en', 'sk'])
    for (const n of NS) {
      const s = sp(read(`./locales/${l}/${n}.json`))
      for (const r of retired) assert.ok(!s.includes(r), `${l}/${n}: ${r}`)
    }
})

test('AC-703 every namespace has the same keys in en and sk', () => {
  for (const f of readdirSync(new URL('./locales/en/', import.meta.url)).filter((n) => n.endsWith('.json'))) {
    const n = f.replace('.json', '')
    assert.deepEqual(Object.keys(flat(loc('sk', n))).sort(), Object.keys(flat(loc('en', n))).sort(), f)
  }
})

test('AC-704 sk binds single-letter prepositions', () => {
  const re = /(?<!\p{L})[kosuvz] /iu
  for (const n of NS)
    for (const [k, v] of strings(loc('sk', n))) assert.doesNotMatch(v, re, `${n}:${k}`)
  for (const c of collaborations) assert.doesNotMatch(c.role.sk, re, `collaborations ${c.role.sk}`)
})

test('AC-705 no hardcoded accessible names in site and product components', () => {
  for (const f of [...tsx('../components/site/'), ...tsx('../components/products/')]) {
    const s = readFileSync(f, 'utf8')
    assert.doesNotMatch(s, /(?:aria-label|alt)="[^"]+"/, f)
    assert.doesNotMatch(s, /(?:aria-label|alt)=\{`/, f)
  }
  const [ce, cs2, pe, ps] = [loc('en', 'common'), loc('sk', 'common'), loc('en', 'products'), loc('sk', 'products')]
  const pairs: [string, string, string][] = [
    ['nav.home', ce.nav?.home, cs2.nav?.home], ['nav.main', ce.nav?.main, cs2.nav?.main],
    ['alt.icon', pe.alt?.icon, ps.alt?.icon], ['alt.screenshot', pe.alt?.screenshot, ps.alt?.screenshot],
  ]
  for (const [k, e, s] of pairs) {
    assert.ok(e?.trim() && s?.trim(), k)
    assert.notEqual(s, e, k)
  }
  for (const a of [pe.alt, ps.alt]) {
    assert.ok(a?.icon?.includes('{{name}}'), 'alt.icon {{name}}')
    for (const x of ['{{name}}', '{{n}}']) assert.ok(a?.screenshot?.includes(x), `alt.screenshot ${x}`)
  }
})

test('AC-706 JARVIS steps confirm before acting', () => {
  const want = {
    en: ['Request', 'Choose', 'Check', 'Confirm', 'Do', 'Record'],
    sk: ['Zadanie', 'Výber', 'Kontrola', 'Potvrdenie', 'Vykonanie', 'Záznam'],
  }
  for (const [l, w] of Object.entries(want)) {
    const steps: { title: string }[] = loc(l, 'caseStudies').jarvis?.workflow?.steps ?? []
    assert.deepEqual(steps.map((s) => sp(s.title)), w, l)
  }
})

test('AC-707 section label differs from its heading', () => {
  const norm = (s: unknown) => sp(String(s ?? '')).trim().toLowerCase()
  for (const l of ['en', 'sk']) {
    const c = loc(l, 'caseStudies')
    for (const { slug } of cs.caseStudies)
      for (const s of ['challenge', 'solution', 'value', 'principles', 'nextSteps'])
        assert.notEqual(norm(c[slug]?.sections?.[s] ?? c.sections?.[s]), norm(c[slug]?.[s]?.heading), `${l} ${slug}.${s}`)
  }
})

test('AC-708 one term per status and one founder name', () => {
  for (const l of ['en', 'sk']) {
    const c = loc(l, 'caseStudies')
    for (const { slug, status } of cs.caseStudies)
      if (status === 'concept') assert.equal(c[slug]?.eyebrow, c.status?.concept, `${l} ${slug}.eyebrow`)
    assert.ok(c.status?.production && c.jarvis?.eyebrow?.startsWith(c.status.production), `${l} jarvis.eyebrow`)
    for (const [k, v] of strings(c))
      assert.doesNotMatch(sp(v), /\bconcept\b|koncept|Example solution|Príklad riešenia/i, `${l} ${k}`)
    assert.equal(loc(l, 'home').ceo?.name, 'Andrej Skalický', `${l} ceo.name`)
    for (const n of NS) assert.ok(!read(`./locales/${l}/${n}.json`).includes('Skalicky'), `${l}/${n} Skalicky`)
  }
})

test('AC-709 JARVIS has no jargon and one name', () => {
  const rules = {
    en: { principle: 'The system runs on a single server of our own; admin access only over a private network.', label: 'approval', status: 'awaiting approval' },
    sk: { principle: 'Systém beží na jednom našom serveri; administrátorský prístup len cez súkromnú sieť.', label: 'schválenie', status: 'čaká na schválenie' },
  }
  for (const [l, r] of Object.entries(rules)) {
    const c = loc(l, 'caseStudies')
    const all = [...strings(c.jarvis ?? {}), ...strings(c.figures?.jarvis ?? {})].map(([k, v]) => [k, sp(v)])
    for (const [k, v] of all)
      if (l === 'en') {
        assert.doesNotMatch(v, /\b(gate|executor|registry|deterministic|adapters?|tokens?)\b/i, k)
        assert.doesNotMatch(v, /\bUI\b/, k)
      } else {
        assert.doesNotMatch(v, /brán|vykonávač|registr|deterministick|adaptér|token|podnet/i, k)
        assert.doesNotMatch(v, /JARVIS\p{Ll}/u, k)
      }
    const intro = sp(c.jarvis?.intro ?? '')
    assert.ok(intro && !intro.includes(l === 'en' ? 'on its own' : 'samostatne'), `${l} intro`)
    assert.equal(sp(c.jarvis?.principles?.items?.[3] ?? ''), r.principle)
    assert.equal(sp(c.figures?.jarvis?.fields?.[3]?.label ?? ''), r.label)
    assert.equal(sp(c.figures?.jarvis?.outputStatus ?? ''), r.status)
  }
})

test('AC-710 organization description is localized', () => {
  const root = read('../routes/__root.tsx')
  assert.ok(!root.includes('Small Slovak software studio'))
  assert.ok(root.includes('meta.organization'))
  assert.ok(root.includes("vatID: 'SK2122528089'"))
  const [e, s] = ['en', 'sk'].map((l) => loc(l, 'common').meta?.organization)
  assert.ok(e?.trim() && s?.trim())
  assert.notEqual(s, e)
})

const LEGAL_DOCS = ['chatbotTerms', 'chatbotDpa'] as const
type Section = { heading?: unknown; paragraphs?: unknown; items?: unknown }
const sectionsOf = (d: { sections?: Section[] } | undefined): Section[] => d?.sections ?? []
const joined = (o: unknown) => strings(o ?? {}).map(([, v]) => sp(v)).join('\n')

test('AC-801 chatbot legal pages exist with a date and the shared provider block', () => {
  for (const doc of LEGAL_DOCS) {
    const en = loc('en', 'legal')[doc]
    const sk = loc('sk', 'legal')[doc]
    for (const d of [en, sk]) {
      const f = flat(d ?? {})
      for (const k of ['title', 'lastUpdated', 'intro', 'related', 'meta.title', 'meta.description'])
        assert.ok(String(f[k] ?? '').trim(), `${doc}.${k}`)
      const sections = sectionsOf(d)
      assert.ok(sections.length >= 15, `${doc} has ${sections.length} sections`)
      for (const s of sections) {
        assert.match(String(s.heading ?? ''), /^\d+\. /)
        assert.ok(Array.isArray(s.paragraphs) && Array.isArray(s.items), String(s.heading))
      }
      for (const [k, v] of strings(d ?? {})) assert.doesNotMatch(v, /draft|template|návrh|šablón|koncept/i, k)
    }
    assert.notEqual(sk?.title, en?.title)
  }
  const docSrc = new URL('../components/legal/LegalDocument.tsx', import.meta.url)
  const src = existsSync(docSrc) ? readFileSync(docSrc, 'utf8') : ''
  assert.ok(src.includes('terms.sections.contact.company'), 'provider block: company')
  assert.ok(src.includes('terms.sections.contact.ico'), 'provider block: ico')
  // cross-references are [[doc]] markers rendered as links to the same-language route
  const routes: Record<string, string> = {
    terms: '/$lang/terms-of-use', privacy: '/$lang/privacy-policy',
    chatbotTerms: '/$lang/chatbot-terms', chatbotDpa: '/$lang/chatbot-dpa',
  }
  for (const doc of LEGAL_DOCS) {
    const marks = (l: string) => [...joined(loc(l, 'legal')[doc]).matchAll(/\[\[(\w+)\]\]/g)].map((m) => m[1]).sort()
    assert.ok(marks('en').length > 0, `${doc} links other documents`)
    assert.deepEqual(marks('sk'), marks('en'), `${doc} same links in en and sk`)
    for (const k of marks('en')) assert.ok(src.includes(`${k}: '${routes[k]}'`), `${k} resolves to ${routes[k]}`)
    for (const l of ['en', 'sk']) assert.ok(!joined(loc(l, 'legal')[doc]).includes('https://spexsol.sk'), `${l} ${doc} plain URL`)
    assert.doesNotMatch(joined(loc('sk', 'legal')[doc]), /e-mail/i, `sk ${doc} uses a non-breaking hyphen`)
  }
  const ctas = ['en', 'sk'].map((l) => loc(l, 'legal').chatbotDpa?.cta?.heading)
  assert.deepEqual(ctas, ['Questions about data processing?', 'Máte otázky k spracúvaniu údajov?'])
  assert.ok(src.includes('`${doc}.cta.heading`'), 'DPA box uses its own heading key')
  for (const r of ['chatbot-terms', 'chatbot-dpa']) {
    const p = new URL(`../routes/$lang/${r}.tsx`, import.meta.url)
    const route = existsSync(p) ? readFileSync(p, 'utf8') : ''
    for (const s of ['LegalDocument', `'/$lang/${r}'`, `'/${r}'`]) assert.ok(route.includes(s), `${r} ${s}`)
  }
})

test('AC-802 terms state the billing lifecycle', () => {
  for (const l of ['en', 'sk']) {
    const text = joined(loc(l, 'legal').chatbotTerms)
    for (const re of [/\b14\b/, /\b15\b/, /\b30\b/, /Stripe/, /EUR/]) assert.match(text, re, `${l} ${re}`)
    const contract = sectionsOf(loc(l, 'legal').chatbotTerms).find((s) => /Stripe Checkout/.test(joined(s)))
    assert.ok(joined(contract).includes('[[chatbotDpa]]'), `${l} contract section links the DPA`)
  }
  assert.ok(read('../components/legal/LegalDocument.tsx').includes("chatbotDpa: '/$lang/chatbot-dpa'"), 'DPA link target')
  const en = joined(loc('en', 'legal').chatbotTerms)
  assert.match(en, /companies|business/i)
  assert.match(en, /Slovak/)
  assert.match(joined(loc('sk', 'legal').chatbotTerms), /Slovensk/)
  // each billing step must sit in its own section, so dropping one fails
  const rules: Record<string, Array<[RegExp, RegExp[]]>> = {
    en: [
      [/Trial/, [/\b14-day\b/, /day 15\b/]],
      [/Non-Payment/, [/up to 14 days/, /within 30 days of the pause/]],
      [/Removal/, [/paused for 30 days/, /export/]],
    ],
    sk: [
      [/skúšobné/, [/14-dňové/, /15\. deň/]],
      [/Neuhradená/, [/najviac 14 dní/, /do 30 dní od pozastavenia/]],
      [/Odstránenie/, [/pozastavená 30 dní/, /export/]],
    ],
  }
  for (const [l, list] of Object.entries(rules))
    for (const [heading, res] of list) {
      const s = sectionsOf(loc(l, 'legal').chatbotTerms).find((x) => heading.test(String(x.heading ?? '')))
      const text = joined(s)
      for (const re of res) assert.match(text, re, `${l} ${heading} ${re}`)
    }
})

test('AC-803 dpa names roles and sub-processors', () => {
  const expected: Record<string, RegExp[]> = {
    en: [/controller/i, /processor/i, /48 hours/, /audit/i],
    sk: [/prevádzkovateľ/i, /sprostredkovateľ/i, /48 hod/, /audit/i],
  }
  const names = ['Stripe', 'Anthropic', 'Resend']
  for (const [l, res] of Object.entries(expected)) {
    const dpa = loc(l, 'legal').chatbotDpa
    const text = joined(dpa)
    for (const n of names) assert.ok(text.includes(n), `${l} ${n}`)
    const subs = sectionsOf(dpa).find((s) => names.every((n) => joined(s.items).includes(n)))
    assert.equal(Array.isArray(subs?.items) ? subs.items.length : 0, 4, `${l} sub-processor items`)
    for (const re of res) assert.match(text, re, `${l} ${re}`)
  }
})

test('AC-804 only the two known placeholders', () => {
  const allowed = ['TODO(F7-HOSTING)', 'TODO(F7-BACKUP-RETENTION)']
  const todos = (l: string) =>
    LEGAL_DOCS.flatMap((d) => joined(loc(l, 'legal')[d]).match(/TODO\([^)]*\)/g) ?? []).sort()
  const [en, sk] = [todos('en'), todos('sk')]
  assert.ok(en.length > 0, 'en has the placeholders')
  for (const m of [...en, ...sk]) assert.ok(allowed.includes(m), m)
  assert.deepEqual(sk, en)
  for (const l of ['en', 'sk'])
    for (const d of LEGAL_DOCS) {
      const text = joined(loc(l, 'legal')[d])
      assert.ok(!text.includes('57004196') && !text.includes('Bojničky'), `${l} ${d} repeats company data`)
    }
})

const chatbotRoute = () => {
  const u = new URL('../routes/$lang/products/chatbot.tsx', import.meta.url)
  return existsSync(u) ? readFileSync(u, 'utf8') : ''
}

test('AC-815 comeback form posts email and lang by GET', () => {
  const src = chatbotRoute()
  for (const s of ['method="get"', 'action={RETURN_URL}', 'type="email"', 'name="email"', 'required', 'name="lang"', 'htmlFor='])
    assert.ok(src.includes(s), s)
  assert.ok(!src.includes('chatbot.spexsol.sk'), 'no checkout address literal')
  assert.ok(!src.includes('useState'), 'no client state')
})

test('AC-816 chatbot is listed', async () => {
  const { products } = await import('../data/products.ts')
  const list = products.filter((p) => p.slug === 'chatbot')
  assert.equal(list.length, 1)
  for (const l of ['en', 'sk'] as const)
    for (const k of ['tagline', 'description'] as const) {
      const v = list[0]?.[k]?.[l] ?? ''
      assert.ok(v.trim(), `${k}.${l}`)
      if (l === 'sk') assert.doesNotMatch(v, /(?<!\p{L})[kosuvz] /iu, `${k}.sk`)
    }
  assert.ok(existsSync(new URL('../../public/icon-192.png', import.meta.url)), 'icon exists')
})

test('AC-817 page copy is complete in both languages', () => {
  for (const l of ['en', 'sk']) {
    const c = loc(l, 'products').chatbot
    assert.equal(c?.features?.items?.length, 5, `${l} features`)
    assert.equal(c?.faq?.items?.length, 6, `${l} faq`)
  }
  const en = sp(loc('en', 'products').chatbot?.pricing?.terms ?? '')
  for (const re of [/14 days/, /card/i, /VAT/]) assert.match(en, re)
  const sk = sp(loc('sk', 'products').chatbot?.pricing?.terms ?? '')
  for (const re of [/14 dní/, /DPH/]) assert.match(sk, re)
  const src = chatbotRoute()
  for (const s of ['to="/$lang/chatbot-terms"', 'to="/$lang/chatbot-dpa"', 'to="/$lang/contact"', 'role="status"', 'checkoutUrl('])
    assert.ok(src.includes(s), s)
})

test('AC-817 chatbot Trans tags are not HTML void elements', () => {
  // react-i18next renders a void tag name (<link>, <br>…) as an empty element and drops its text
  const VOID = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']
  for (const l of ['en', 'sk'])
    for (const [k, v] of strings(loc(l, 'products').chatbot ?? {}))
      for (const [, tag] of v.matchAll(/<\/?([a-z][\w-]*)\b/gi))
        assert.ok(!VOID.includes(tag.toLowerCase()), `${l} chatbot.${k}: <${tag}>`)
  assert.ok(chatbotRoute().includes('contact: <Link'), 'contact component')
})

test('AC-817 document formats are named', () => {
  for (const l of ['en', 'sk']) {
    const c = loc(l, 'products').chatbot
    for (const s of [c?.features?.items?.[0]?.body, c?.faq?.items?.[0]?.a])
      assert.match(sp(s ?? ''), /Word \(\.docx\)/, `${l} ${s}`)
  }
})

test('AC-813 banner is focused on load and success claims no purchase', () => {
  const src = chatbotRoute()
  for (const s of ['tabIndex={-1}', '.focus()', 'bg-grow-soft', 'text-grow-text']) assert.ok(src.includes(s), s)
  assert.match(sp(loc('en', 'products').chatbot?.banner?.success ?? ''), /^If you completed checkout/)
  assert.match(sp(loc('sk', 'products').chatbot?.banner?.success ?? ''), /^Ak ste /)
})

test('AC-815 comeback field has a pattern and a localized placeholder', () => {
  const src = chatbotRoute()
  for (const s of ['pattern={EMAIL_PATTERN}', "placeholder={t('chatbot.comeback.placeholder')}"]) assert.ok(src.includes(s), s)
  assert.equal(loc('en', 'products').chatbot?.comeback?.placeholder, 'name@company.com')
  assert.equal(loc('sk', 'products').chatbot?.comeback?.placeholder, 'meno@firma.sk')
})

test('AC-816 home row marks the chatbot as available or in preparation, by the sales flag', () => {
  const [en, sk] = ['en', 'sk'].map((l) => loc(l, 'home').work ?? {})
  assert.equal(en.available, 'Available')
  assert.equal(sk.available, 'Dostupné')
  assert.equal(en.preparing, 'In preparation')
  assert.equal(sk.preparing, 'Pripravujeme')
  for (const w of [en, sk])
    for (const k of ['subtitle', 'subtitlePreparing'])
      assert.doesNotMatch(sp(w[k] ?? ''), /These are not projects|Nejde o projekty/)
  const home = read('../routes/$lang/index.tsx')
  assert.ok(home.includes("status={t(SALES_OPEN ? 'work.available' : 'work.preparing')}"), 'home passes the status')
  assert.ok(home.includes("t(SALES_OPEN ? 'work.subtitle' : 'work.subtitlePreparing')"), 'home picks the subtitle')
})

test('chatbot sales flag: off by default, product page hides buying when off', () => {
  const page = read('../routes/$lang/products/chatbot.tsx')
  for (const s of ['{!SALES_OPEN && (', '{SALES_OPEN && checkout && (', '{SALES_OPEN ? (', '{SALES_OPEN && (\n        <section aria-labelledby="comeback-title"'])
    assert.ok(page.includes(s), s)
  for (const l of ['en', 'sk']) {
    const c = loc(l, 'products').chatbot
    assert.ok(c.preparing.includes('<contact>') && c.preparing.includes('</contact>'), `${l} preparing link`)
    assert.ok(c.pricing.soon, `${l} soon`)
  }
})

const NBSP = ' '
const SIMPLE = { en: [/a few days to 2 weeks/, /2 to 8 weeks/], sk: [/niekoľko dní až 2 týždne/, /2 až 8 týždňov/] }
const priceTier = (g: string) => (cs as { priceTier?: (g: string) => string }).priceTier?.(g)
const pricing = (l: string) => loc(l, 'caseStudies').pricing ?? {}

test('AC-822 from-price in the hero line and meta, not on home', async () => {
  for (const l of ['en', 'sk']) assert.ok(String(loc(l, 'products').chatbot?.from ?? '').includes('{{price}}'), l)
  for (const x of ['i18nKey="chatbot.from"', 'values={{ price: price.format(PACKAGES[0].month) }}'])
    assert.ok(chatbotRoute().includes(x), `hero line ${x}`)
  assert.match(sp(loc('en', 'products').chatbot?.meta?.description ?? ''), /From €60 per month/)
  assert.match(sp(loc('sk', 'products').chatbot?.meta?.description ?? ''), /Od 60 € mesačne/)
  assert.ok(String(loc('sk', 'products').chatbot?.meta?.description ?? '').includes(`60${NBSP}€`), 'raw sk nbsp')
  const { products } = await import('../data/products.ts')
  const tagline = products.find((p) => p.slug === 'chatbot')?.tagline
  for (const l of ['en', 'sk'] as const) assert.doesNotMatch(tagline?.[l] ?? '', /€|\d/, `tagline.${l}`)
})

test('AC-823 setup offer under the packages', () => {
  const [en, sk] = ['en', 'sk'].map((l) => String(loc(l, 'products').chatbot?.pricing?.setup ?? ''))
  for (const re of [/€300 one-off/, /free/]) assert.match(sp(en), re)
  for (const re of [/300 € jednorazovo/, /zadarmo/]) assert.match(sp(sk), re)
  for (const s of [en, sk]) assert.ok(s.includes('<contact>') && s.includes('</contact>'), s)
  assert.ok(chatbotRoute().includes('i18nKey="chatbot.pricing.setup"'), 'route uses setup')
})

test('AC-824 chatbot that acts shows in both sales states', () => {
  const want = {
    en: { price: [/€1,500 one-off/, /package/] },
    sk: { price: [/1 500 € jednorazovo/, /balík/] },
  }
  for (const l of ['en', 'sk'] as const) {
    const a = loc(l, 'products').chatbot?.actions ?? {}
    assert.equal(a.items?.length, 5, `${l} items`)
    for (const re of want[l].price) assert.match(sp(a.price ?? ''), re, `${l} price`)
    for (const re of SIMPLE[l]) assert.match(sp(a.timeframe ?? ''), re, `${l} timeframe`)
    for (const k of ['contact', 'reply']) assert.ok(String(a[k] ?? '').trim(), `${l} ${k}`)
    assert.doesNotMatch(String(a.contact ?? ''), /</, `${l} contact is a button label`)
  }
  const src = chatbotRoute()
  assert.ok(src.includes("{t('chatbot.actions.contact')}"), 'contact button')
  const [p, a, f] = ['pricing-title', 'actions-title', 'faq-title'].map((s) => src.indexOf(s))
  assert.ok(p > 0 && p < a && a < f, 'pricing < actions < faq')
  assert.doesNotMatch(src, /SALES_OPEN[^\n]*\n\s*<section aria-labelledby="actions-title"/)
})

test('AC-825 price tier comes from the group', () => {
  assert.equal(priceTier('live'), 'automation')
  assert.equal(priceTier('workflow'), 'automation')
  assert.equal(priceTier('ai'), 'individual')
  const tier = (slug: string) => priceTier(cs.getCaseStudyBySlug(slug)?.group ?? '')
  assert.equal(tier('jarvis'), 'automation')
  assert.equal(tier('fieldflow'), 'automation')
  assert.equal(tier('knowledge-assistant'), 'individual')
  for (const c of cs.caseStudies) assert.ok(['automation', 'individual'].includes(priceTier(c.group) ?? ''), c.slug)
  const src = read('../routes/$lang/case-studies/$slug.tsx')
  for (const s of ['priceTier(caseStudy.group)', "t('pricing.spec.price')", "t('pricing.spec.timeframe')", "tier === 'automation' && ("])
    assert.ok(src.includes(s), s)
})

test('AC-826 tier prices and timeframes', () => {
  const want = { en: [/€1,500/, /VAT/], sk: [/1 500 €/, /DPH/] }
  for (const l of ['en', 'sk'] as const) {
    const a = pricing(l).automation ?? {}
    for (const re of want[l]) assert.match(sp(a.price ?? ''), re, `${l} price`)
    for (const k of ['timeframe', 'detail'])
      for (const re of SIMPLE[l]) assert.match(sp(a[k] ?? ''), re, `${l} ${k}`)
    for (const [k, v] of strings(pricing(l).individual ?? {})) assert.doesNotMatch(v, /\d|€/, `${l} individual.${k}`)
  }
  assert.ok(String(pricing('sk').automation?.price ?? '').includes(`1${NBSP}500${NBSP}€`), 'raw sk nbsp')
  assert.equal(pricing('en').individual?.price, 'Priced individually')
  assert.equal(pricing('sk').individual?.price, 'Individuálna cena')
})

test('AC-827 one shared pricing section before the closing CTA', () => {
  const want = {
    en: { audit: [/€500/, /credited against the project/], maintenance: /individually/, exVat: /VAT/ },
    sk: { audit: [/500 €/, /odpočítame/], maintenance: /individuálne/, exVat: /DPH/ },
  }
  const norm = (s: unknown) => sp(String(s ?? '')).trim().toLowerCase()
  for (const l of ['en', 'sk'] as const) {
    const p = pricing(l)
    for (const re of want[l].audit) assert.match(sp(p.section?.audit ?? ''), re, `${l} audit`)
    assert.match(sp(p.section?.maintenance ?? ''), want[l].maintenance, `${l} maintenance`)
    assert.match(sp(p.exVat ?? ''), want[l].exVat, `${l} exVat`)
    assert.ok(norm(p.section?.label), `${l} label`)
    assert.notEqual(norm(p.section?.label), norm(p.section?.heading), `${l} label vs heading`)
    const c = loc(l, 'caseStudies')
    for (const { slug } of cs.caseStudies) assert.equal(c[slug]?.pricing, undefined, `${l} ${slug}.pricing`)
  }
  const src = read('../routes/$lang/case-studies/$slug.tsx')
  const i = src.indexOf('id="pricing"')
  assert.ok(i > 0 && i < src.indexOf('<ContactLegalCTA'), 'pricing before closing CTA')
})

test('AC-828 case-study list ends with the service price list', () => {
  const VOID = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']
  const want = {
    en: [/€500/, /^From €1,500$/, /^From €1,500$/, /^Priced individually$/, /^Priced individually$/, /€60 per month/],
    sk: [/500 €/, /^Od 1 500 €$/, /^Od 1 500 €$/, /^Individuálne$/, /^Individuálne$/, /60 € mesačne/],
  }
  for (const l of ['en', 'sk'] as const) {
    const p = pricing(l)
    const items: { name?: string; price?: string }[] = p.list?.items ?? []
    assert.equal(items.length, 6, `${l} items`)
    items.forEach((it, i) => {
      assert.ok(it.name?.trim() && it.price?.trim(), `${l} item ${i}`)
      assert.match(sp(it.price ?? ''), want[l][i], `${l} item ${i} price`)
    })
    assert.ok(items[1]?.name?.includes('<jarvis>'), `${l} jarvis link`)
    assert.ok(items[5]?.name?.includes('<chatbot>'), `${l} chatbot link`)
    assert.ok(p.list?.link?.trim(), `${l} list.link`)
    for (const [k, v] of strings(p))
      for (const [, tag] of v.matchAll(/<\/?([a-z][\w-]*)\b/gi))
        assert.ok(!VOID.includes(tag.toLowerCase()), `${l} pricing.${k}: <${tag}>`)
    for (const re of SIMPLE[l]) assert.match(sp(p.list?.timeframe ?? ''), re, `${l} list.timeframe`)
  }
  assert.doesNotMatch(JSON.stringify(pricing('en').list?.items ?? []), /MVP|SEO|setup|acts/)
  const src = read('../components/case-studies/PriceList.tsx')
  for (const s of ['to="/$lang/products/chatbot" hash="pricing"', "slug: 'jarvis'", 'pricing.exVat', 'id="prices"']) assert.ok(src.includes(s), s)
  const cs = read('../routes/$lang/case-studies/index.tsx')
  const pl = cs.indexOf('<PriceList')
  assert.ok(cs.includes('href="#prices"'), 'jump link to prices')
  assert.ok(pl > cs.indexOf('<ValueCalculator') && pl < cs.indexOf('indexCta'), 'prices after studies, before CTA')
  assert.ok(!read('../routes/$lang/products/index.tsx').includes('PriceList'), 'not on products page')
})

test('AC-829 llms.txt states the prices', () => {
  const txt = read('../../public/llms.txt')
  const lines = txt.split('\n')
  const bot = lines.find((s) => s.includes('/en/products/chatbot)')) ?? ''
  for (const re of [/from 60 EUR per month/, /Start 60, Business 140, Pro 290/, /600, 1,400, 2,900/, /300 EUR/, /1,500 EUR/])
    assert.match(bot, re)
  const prices = lines.filter((s) => s.startsWith('Prices (excl. VAT):'))
  assert.equal(prices.length, 1, 'one prices line')
  for (const re of [/60 EUR/, /300 EUR/, /1,500 EUR/, /500 EUR/, /priced individually/, /2 to 8 weeks/])
    assert.match(prices[0] ?? '', re)
  assert.doesNotMatch(txt, /\b(49|119|249)\b/)
})
