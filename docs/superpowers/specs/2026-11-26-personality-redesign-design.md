# Landing page personality redesign ("Combo 1 · Green bookends")

Date: 2026-11-26. Status: user chose Combo 1, opted out of further questions ("do a comprehensive review and update, I will review later"). Choices marked *Claude's call* are open for review on the PR.

## Intent
The site reads as tidy but plain. The owner wants it to represent SpexSol the company (not only the founder) and to make clear SpexSol does more than build: it also wires analytics, does SEO and AI-search ("agent") SEO, and watches competitors. Personality should come from colour, placement and type on top of the existing design, not a new design language.

## Goals
- Visitors understand in the first screen: SpexSol builds the product and then grows it (measure, get found on Google and in AI answers, stay ahead of competitors).
- The page has visual rhythm and character: colour blocks, a second accent, an expressive type moment.
- Fix the open de-slop findings from the F2 verify pass along the way.

## Non-goals
- No new fonts loaded, no new dependencies, no new routes.
- No prices (positioning rule). No fake metrics.
- No change to `/api/contact`, form validation or submission.

## Anti-goals
- Looks like a template or an AI-generated startup page (gradients, glow blobs, emoji icons, filler copy).
- Breaks EN/SK parity or dark mode.

## Approaches considered
- 10 new aesthetic directions (editorial, Swiss, terminal, bento, cinematic, bold studio, field notes, x-ray, blueprint, report card): rejected by owner.
- Variations of the current design (A green hero, B dark band, C full-picture strip, D centred hero, E second accent, F sage panel): owner asked to combine.
- **Combo 1 (chosen):** A + B + C + E. Combo 2 (F + B + E) was the calmer alternative.
- Font options (Geist, Instrument Serif, Bricolage, Fraunces, Familjen, Geist + serif italic accent): all rejected. See Type.

## Design (decided by owner)
Reference mockup: `docs/superpowers/specs/2026-11-26-combo1-mockup.html` (left card).
1. **Hero on a green block.** Full-width accent-green surface with large rounded bottom corners, cream text, light buttons. The project widget sits on the right and overlaps the green's bottom edge.
2. **Second accent: amber = "grow".** Green keeps meaning build; a warm amber marks grow (analytics, SEO, AI search, competitors). Amber highlighter on the rolling hero word; amber "Replaces …" pill on the widget.
3. **Widget gets a 5th row "Grow"** (amber dot, "analytics · SEO").
4. **Full-picture strip** directly under the hero: five joined tiles, 2 build (green → light green) + 3 grow (amber → light amber): App & web, Automation (+AI), Measure, Get found (SEO + AI search), Stay ahead (competitor review).
5. **"What we do" in an inset dark rounded band** (uses the dark-mode palette in light mode); tabs tagged BUILD / GROW; a new tab for analytics, SEO and AI search.
6. **Monthly partnership card in amber** ("build + grow every month").
7. **Contact section on a green block** mirroring the hero ("green bookends").
8. New hero subtitle: "We build the app, then make sure it's measured, found on Google and in AI answers, and ahead of your competitors." (+ SK equivalent).

## Claude's calls (review these)
- **Type:** keep Geist for UI and body. Headline key words (rolling hero word, one word in selected section titles) switch to **Newsreader italic**, the serif already loaded for the logo wordmark. Ties headings to the logo, zero new font weight. Owner rejected Instrument Serif; Newsreader is the logo's own face.
- **Amber values:** light `#f2c96b` (surface/highlight), `#fbe9c2` / `#fdf8ec` (tints), text-on-amber `#8a5a00`; dark mode equivalents derived and contrast-checked (AA).
- **Dark mode:** green hero/contact use the dark accent tone so the bookends still read; dark band stays dark with a lighter edge.
- **Grow service tab copy:** written new in EN + SK, factual, no claims of results.
- **F2 de-slop leftovers folded in:** Gantt labels at least 10–11px on mobile; pause control right after the visible rolling word (not padded by the longest); hero widget at natural row height (drop F2 stretch, overlap layout replaces it).

## Constraints
- EN + SK parity for every new string; Slovak diacritics and typographic quotes.
- AA contrast on green and amber surfaces, visible focus, `prefers-reduced-motion` respected.
- Tailwind v4 tokens in `src/styles/app.css`; new colours become tokens, not inline hex.

## Left to the builder
Exact spacing, radii, breakpoints, mobile arrangement of the strip (2+3 or vertical), how tabs render the BUILD/GROW tags.
