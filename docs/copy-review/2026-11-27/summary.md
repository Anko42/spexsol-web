# Whole-site copy review, 2026-11-27

Codex (`codex exec`) reviewed all EN and SK copy in 5 batches; copy-reviewer checked the results. The raw Codex output for each batch is in `codex-*.txt` in this folder: `jarvis`, `small` (common/home/products/TSX), `cs0` and `cs1` (other case studies), and `legal`. Severity follows the copy-reviewer: Codex's "block" is kept only when it was verified or breaks a rule.

## Owner decisions
- **JARVIS order.** Bookings and outgoing email wait for confirmation before they run. Order: Request, Choose, Check, Confirm, Do, Record. The intro drops "books courts on its own" ("samostatne").
- **JARVIS hosting wording.** "The system runs on a single server of our own; admin access only over a private network." SK: "Systém beží na jednom našom serveri; administrátorský prístup len cez súkromnú sieť."
- **Name.** "Andrej Skalický" in both locales.
- **Scope.** All copy fixes go in one task. Legal text is excluded; it needs the owner or a lawyer.

## Blocks (must fix)
1. **`common.json` `footer.company.legal` (EN).** "VAT ID: 2122528089" is the DIČ. Fix: "Company ID: 57004196 · Tax ID: 2122528089". The JSON-LD `vatID` SK2122528089 stays.
2. **`caseStudies.json` `pageTitle`.** "Less admin. More time for work that matters." is filler. Fix: EN "Solution examples for everyday business tasks", SK "Príklady riešení pre každodenné firemné úlohy".
3. **`caseStudies.json` `sales-assistant.principles.items[0]`.** EN and SK make different claims. Fix: EN "AI does not set prices or make contractual commitments on its own.", SK "AI samostatne neurčuje ceny ani neprijíma zmluvné záväzky."
4. **`caseStudies.json` `stockflow.intro` (SK).** Grammar: the compound subject needs a plural verb. Fix: "Keď sa príjem a výdaj tovaru zapisujú do rôznych súborov, skutočný stav zásob sa zisťuje ťažko."

## JARVIS rewrite (`caseStudies.json` `jarvis`)

### Problems
- The section label and the heading say the same thing. Fix: the label stays a short noun phrase and the heading says something specific.
- Developer jargon: typed registry, executor, Gate, deterministic, adapters, tokens, UI.
- The step order contradicted the confirmation rule. Fixed per the owner decision above.
- The name is spelled two ways. Use "JARVIS" everywhere; in SK write "systém JARVIS" before declined forms.
- SK calques: Podnet, Vykonávač, „rozbil predpoklady“, „telo správy“, „Chcete to pre svoj tím?“.

### Proposed copy
Keys not listed stay as they are. NBSP rules are not shown here; see Site-wide.

| key | EN | SK |
|---|---|---|
| tagline | A Slack assistant that sorts our email, issues invoices and books sports courts. In daily use at SpexSol since August 2026. | Asistent v Slacku, ktorý triedi našu poštu, vystavuje faktúry a rezervuje športové kurty. V SpexSole ho denne používame od augusta 2026. |
| title | An assistant we built for our own work | Asistent, ktorého sme si postavili pre vlastnú prácu |
| intro | JARVIS is a Slack bot built on Claude. It sorts our email, prepares and issues invoices, and books sports courts. It has been in production at SpexSol since August 2026. We built it for our own operations, and to learn what AI automation really needs before we propose it to clients. | JARVIS je bot v Slacku postavený na modeli Claude. Triedi nám poštu, pripravuje a vystavuje faktúry a rezervuje športové kurty. V SpexSole je v prevádzke od augusta 2026. Postavili sme ho pre vlastnú prevádzku a aby sme zistili, čo AI automatizácia v praxi vyžaduje, skôr než ju navrhneme klientom. |
| cta | Talk about a similar assistant | Porozprávajme sa o podobnom asistentovi |
| illustrationCaption | System diagram | Schéma systému |
| sections.challenge | The problem | Problém |
| sections.principles | Rules | Pravidlá |
| spec.audienceValue | SpexSol's internal operations. A similar setup could suit small teams with a lot of routine admin. | Interná prevádzka SpexSolu. Podobné riešenie môže vyhovovať malým tímom s veľkým objemom rutinnej administratívy. |
| spec.live (label next to URL) | Website | Web |
| challenge.heading | Routine tasks that kept interrupting us | Rutina, ktorá nás neustále vyrušovala |
| challenge.body | Checking email for messages that need a reply. Writing invoices and the emails that go with them. Catching court bookings that open at odd hours. Each task is small, but they come up every day, always at an inconvenient moment. | Prechádzanie pošty, či na niečo treba odpovedať. Písanie faktúr a sprievodných e-mailov. Sledovanie rezervácií kurtov, ktoré sa otvárajú v nevhodnú hodinu. Každá úloha je malá, no vracajú sa denne a vždy v nevhodnej chvíli. |
| solution.heading | A Slack assistant that asks before it acts | Asistent v Slacku, ktorý sa pred akciou opýta |
| solution.body | JARVIS works through Slack. Claude chooses which tool to use; our code decides what is allowed. Anything that spends money or sends a message outside the company waits for explicit confirmation. Connections to our other services run through n8n on our own server, so passwords and access keys never reach the model. Court booking follows fixed steps in a browser; the model steps in only to fix a step that breaks. | JARVIS funguje v Slacku. Claude vyberá, ktorý nástroj použiť, a náš kód určuje, čo je dovolené. Čokoľvek, čo stojí peniaze alebo odosiela správu mimo firmy, čaká na výslovné potvrdenie. Prepojenia na ostatné služby bežia cez n8n na našom serveri, takže prístupové údaje sa k modelu nikdy nedostanú. Rezervácie kurtov sa robia v prehliadači podľa pevných krokov; model zasiahne, až keď sa niektorý krok pokazí. |
| workflow (6 steps, in this order) | Request: A message in Slack, or a scheduled task every morning at 10:00. / Choose: Claude picks the right tool from a fixed list and fills in its details. / Check: Our code checks permissions, budget and the number of retries before anything runs. / Confirm: Bookings and outgoing email wait for a button press or a spoken "yes". / Do: Search email, draft a message, create an EN 16931 invoice PDF, check or book a court. / Record: Every call, its AI usage and the decision taken are saved in Postgres as an audit trail. | Zadanie: Správa v Slacku alebo naplánovaná úloha každé ráno o 10:00. / Výber: Claude vyberie vhodný nástroj z pevného zoznamu a doplní jeho údaje. / Kontrola: Náš kód overí oprávnenia, rozpočet a počet pokusov skôr, než sa čokoľvek spustí. / Potvrdenie: Rezervácie a odchádzajúce e-maily čakajú na stlačenie tlačidla alebo vyslovené „áno“. / Vykonanie: Vyhľadá poštu, pripraví e-mail, vytvorí faktúru v PDF podľa EN 16931, overí alebo rezervuje kurt. / Záznam: Každé volanie, jeho spotreba AI aj rozhodnutie sa ukladajú do databázy Postgres ako auditná stopa. |
| value.heading | What it handles today | Čo zvláda dnes |
| value.items | A daily email digest: which messages from the last 24 hours actually need a reply. / Invoices issued from a Slack message, with the PDF and a draft covering email prepared. / Court availability at three venues, stored for quick lookup and bookable through the assistant. A public page shows it read-only. / An admin screen that shows exactly what the system sends to the model. | Denný prehľad pošty: ktoré správy z posledných 24 hodín naozaj čakajú na odpoveď. / Faktúra vystavená zo správy v Slacku, s pripraveným PDF a konceptom sprievodného e-mailu. / Dostupnosť kurtov v troch areáloch, uložená pre rýchle vyhľadanie, s rezerváciou cez asistenta. Verejná stránka ju zobrazuje len na čítanie. / Administrátorská obrazovka, ktorá ukazuje presne to, čo systém posiela modelu. |
| value.disclaimer | Internal use by one team. The list above describes what the system does, not measured savings for clients. | Interné nasadenie, jeden tím. Zoznam vyššie opisuje, čo systém robí, nie namerané úspory u klientov. |
| principles.heading | Four rules we held to | Štyri pravidlá, ktoré sme dodržali |
| principles.items | The model proposes; our code enforces. Approval is built into the software, not left to an instruction in a prompt. / Only the sender, subject and a short snippet leave the mailbox. Never the message body. / Fixed automation for predictable steps; AI only where the input is free text. / The system runs on a single server of our own; admin access only over a private network. | Model navrhuje, náš kód vynucuje. Schvaľovanie je súčasťou softvéru, nie len pokyn pre model. / Zo schránky odchádza len odosielateľ, predmet a krátky úryvok. Nikdy nie samotný text správy. / Pevná automatizácia na predvídateľné kroky; AI len tam, kde je vstupom voľný text. / Systém beží na jednom našom serveri; administrátorský prístup len cez súkromnú sieť. |
| nextSteps.heading | Two lessons from running it | Dve skúsenosti z prevádzky |
| nextSteps.body | The second venue broke assumptions the first one hid, so the booking modules now read each venue's settings from its web page instead of fixed values. We also had to measure AI usage per request before we could control it. We bring these lessons to client projects from day one. | Druhý areál odhalil predpoklady, ktoré ten prvý skrýval, preto si rezervačné moduly nastavenia každého areálu čítajú z jeho webovej stránky, nie z pevných hodnôt. Spotrebu AI sme museli najprv merať pri každej požiadavke, až potom sa dala riadiť. Tieto skúsenosti prinášame do klientskych projektov od prvého dňa. |
| closing.heading | Want something similar for your team? | Chcete niečo podobné pre svoj tím? |
| closing.body | Much of JARVIS can be reused: the approval checks, the integration layer and the audit trail. Let's talk about which of your routine tasks it could take over first. | Veľkú časť systému JARVIS môžeme použiť znova: kontrolu a schvaľovanie úkonov, integračnú vrstvu aj auditnú stopu. Porozprávajme sa, ktorú z vašich rutinných úloh by mohol prevziať ako prvú. |
| meta.title | JARVIS: AI assistant in production \| SpexSol | JARVIS: AI asistent v prevádzke \| SpexSol |
| meta.description | Slack assistant built on Claude that sorts email, issues invoices and books sports courts. In production at SpexSol since August 2026. | Asistent v Slacku postavený na modeli Claude, ktorý triedi poštu, vystavuje faktúry a rezervuje športové kurty. V SpexSole je v prevádzke od augusta 2026. |

### JARVIS figure (`figures.jarvis`)
- Rename the "gate" / "brána" label to "approval" / "schválenie".
- Change `outputStatus` from "confirmed" to "awaiting approval" / „čaká na schválenie“.
- The mock amount "1 250,00 €" is sample data, not a price, so it stays.

## Site-wide (risks and nits)
- **Hardcoded English in TSX.** Move these into the locale files:
  - `aria-label="SpexSol — home"` in `SiteHeader` and `SiteFooter`; SK "SpexSol — úvod".
  - `aria-label="Main"`; EN "Main navigation", SK "Hlavná navigácia".
  - Alt text in `ProductHero` and `ProductGallery`.
  - The Organization JSON-LD description in `__root.tsx`; SK version in the codex-small output.
- **`common.json`:**
  - `footer.tagline`: EN "A small software studio from Slovakia." / SK "Malé softvérové štúdio zo Slovenska."
  - `meta.home.title`: "SpexSol: software development for businesses" / "SpexSol: vývoj softvéru pre firmy".
  - `nav.caseStudiesShort`: "Cases" is ambiguous; use "Case studies" if it fits the nav.
- **`home.json`:** `ceo.name` is "Skalický" in both locales. The `ceo.tagline` / `strip.items.4.title` / services / `work.subtitle` / `products.description` / offer / FAQ parity and claim fixes are in `codex-small.txt` and the copy-reviewer report. Apply them with no outcome promises and EN/SK meaning parity.
  - `contact.errors.messageTooShort` SK: "Napíšte aspoň 10 znakov."
  - `figures.grow.items.3.status` SK: "preskúmaná".
- **`products.json` and `src/data/collaborations.ts`:** `spec.get` becomes "Open or download" / "Otvoriť alebo stiahnuť". The collab title and meta parity fixes and the jargon in the collaboration descriptions are in `codex-small.txt`.
- **`caseStudies.json`, other case studies:**
  - One eyebrow term for every concept: "Proposed solution" / „Návrh riešenia“.
  - The value disclaimer, next steps, closing and tagline parity fixes, the solution.body parity fixes, quoteflow / shiftflow / stockflow wording, and figure statuses that should be "awaiting approval" are in `codex-cs0.txt` and `codex-cs1.txt`.
  - Calculator wording, and `live.*` changes to "In production" / „V prevádzke“.
- **NBSP.** In SK, the space after a single-letter preposition (k, o, s, u, v, z, any case) must be U+00A0. Enforce it with a unit test across the SK locale files, not by hand.

## Terminology (use everywhere)
| concept | EN | SK |
|---|---|---|
| case-study page | case study | prípadová štúdia |
| not built yet | proposed solution | návrh riešenia |
| running | in production | v prevádzke |
| product name | JARVIS | JARVIS ("systém JARVIS" before declined forms) |
| email | email | e-mail |
| human sign-off | approval / approve | schválenie / schváliť (JARVIS button press = confirmation / potvrdenie) |
| SK quotes | "…" | „…“ |
