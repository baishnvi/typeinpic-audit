# TypeInPic — Product Audit & Type Match Workbench

**Feb 2027 Internship pre-selection submission · Product, Technology & Innovation Intern**

One interactive page that covers all six tasks of the assignment — and doubles as the deliverable.

![TypeInPic audit — hero](shots/readme/01-hero.png)

---

## Screenshots

All screenshots below are live captures of the running app, taken at 1440 × 900 (desktop) and 390 × 844 (mobile). Click any image to open it full-size.

### Method — how I tested + editable credit ledger

| Setup, environment & credit ledger | Credit ledger (editable table) |
|---|---|
| <a href="shots/readme/02-method.png"><img src="shots/readme/02-method.png" alt="Method section: setup and environment" width="430"></a> | <a href="shots/readme/02b-credit-ledger.png"><img src="shots/readme/02b-credit-ledger.png" alt="Credit ledger" width="430"></a> |

### Task 1 — Product audit: probe matrix, findings board, exports

| Audit overview: counters, filters, exports | 46-probe matrix (P / F / B + note) |
|---|---|
| <a href="shots/readme/03-audit.png"><img src="shots/readme/03-audit.png" alt="Audit section: summary cards and toolbar" width="430"></a> | <a href="shots/readme/03b-probes.png"><img src="shots/readme/03b-probes.png" alt="Probe matrix" width="430"></a> |

### Task 2 — Competitive intelligence

| Positioning map & three honest conclusions | Competitor cards (model, price, better than us, our edge) |
|---|---|
| <a href="shots/readme/04-market.png"><img src="shots/readme/04-market.png" alt="Market section: positioning map" width="430"></a> | <a href="shots/readme/04b-competitors.png"><img src="shots/readme/04b-competitors.png" alt="Competitor cards" width="430"></a> |

### Task 3 — Independent product opinion

<a href="shots/readme/05-opinion.png"><img src="shots/readme/05-opinion.png" alt="Opinion section: scorecard and verdict" width="860"></a>

### Task 4 — Type Match Workbench (working prototype)

| The pitch & how it works | The tool: coffee sample (serif, dark on light) |
|---|---|
| <a href="shots/readme/06-workbench-intro.png"><img src="shots/readme/06-workbench-intro.png" alt="Workbench intro" width="430"></a> | <a href="shots/readme/06b-workbench-tool.png"><img src="shots/readme/06b-workbench-tool.png" alt="Workbench with coffee poster" width="430"></a> |

| Gym poster: light ink on dark ground, condensed sans | Trial a different match + edited replacement (`NO SHORTCUTS`) |
|---|---|
| <a href="shots/readme/06c-workbench-gym.png"><img src="shots/readme/06c-workbench-gym.png" alt="Workbench with gym poster" width="430"></a> | <a href="shots/readme/06d-workbench-edited.png"><img src="shots/readme/06d-workbench-edited.png" alt="Workbench with edited text" width="430"></a> |

### Task 5 — First 30 days

<a href="shots/readme/07-plan.png"><img src="shots/readme/07-plan.png" alt="First 30 days plan" width="860"></a>

### Task 6 — Decision-making test

<a href="shots/readme/08-decisions.png"><img src="shots/readme/08-decisions.png" alt="Decisions section" width="860"></a>

### Summary & submitter footer

<a href="shots/readme/09-summary.png"><img src="shots/readme/09-summary.png" alt="Six-line summary and footer" width="860"></a>

### Mobile — 390 × 844

| Hero | Audit | Workbench | Market | Decisions |
|---|---|---|---|---|
| <a href="shots/readme/10-mobile-hero.png"><img src="shots/readme/10-mobile-hero.png" alt="Mobile hero" width="164"></a> | <a href="shots/readme/11-mobile-audit.png"><img src="shots/readme/11-mobile-audit.png" alt="Mobile audit" width="164"></a> | <a href="shots/readme/12-mobile-workbench.png"><img src="shots/readme/12-mobile-workbench.png" alt="Mobile workbench" width="164"></a> | <a href="shots/readme/13-mobile-market.png"><img src="shots/readme/13-mobile-market.png" alt="Mobile market" width="164"></a> | <a href="shots/readme/14-mobile-decisions.png"><img src="shots/readme/14-mobile-decisions.png" alt="Mobile decisions" width="164"></a> |

---

## What's inside

| # | Task | Section | Where it lives |
|---|------|---------|----------------|
| 00 | Method + credit ledger | `#method` | `src/components/Method.tsx` |
| 01 | Product audit: 46-probe matrix + findings board, Markdown/CSV export | `#audit` | `src/components/Audit.tsx`, `src/lib/store.tsx`, `src/lib/exporters.ts` |
| 02 | Competitive intelligence: positioning map, 8 products, watchlist, jobs-to-be-done, 3 opportunities | `#market` | `src/components/Market.tsx` + `src/data/content.ts` |
| 03 | Independent opinion: scorecard + "would I use it / pay for it" verdict | `#opinion` | `src/components/Opinion.tsx` |
| 04 | **Working prototype** — Type Match Workbench | `#workbench` | `src/components/Workbench.tsx`, `src/lib/typeMatch.ts`, `src/lib/samples.ts` |
| 05 | First 30 days: week-by-week plan, support asks, risks | `#plan` | `src/components/Plan30.tsx` |
| 06 | Decision-making test: 5 decisions with options, call, reasoning, kill criteria, impact | `#decisions` | `src/components/Decisions.tsx` |
| — | Six-line summary, deliverables, submitter, "Save as PDF" | `#summary` | `src/components/Footer.tsx` |

Everything in the Audit section that you type (probe results, findings, credit ledger) is saved in **your browser's `localStorage`** (key `tip-audit-v1`). Nothing is sent anywhere.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-checks (tsc -b) and builds into dist/
npm run preview    # serves dist/ at http://localhost:4173
npm run pdf        # print-ready PDF -> TypeInPic-Audit-Assessment.pdf (needs `npm run dev` running)
```

You can also click the **PDF** button on the page itself and choose "Save as PDF". `npm run pdf` does the same thing headlessly and reads whatever you filled in the page from that browser profile's `localStorage`, so run it after filling your findings and credit ledger.

`dist/` is fully static with relative asset paths (`base: "./"`), so it works from any host or sub-folder: Netlify Drop, Vercel, GitHub Pages, Cloudflare Pages, or `npm run preview` locally.
Serve it over HTTP — opening `dist/index.html` directly via `file://` will not work because browsers block module scripts there.

The only external request the page makes is **Google Fonts** (3 UI families + the 16 candidate faces in `index.html`). The prototype waits for those faces to load before scoring; offline, it falls back to system fonts and the ranking is much less accurate.

---

## Read this before you submit

This project was built as a complete scaffold with a real, working prototype. Some content is **necessarily a draft** because it depends on things only you can do: actually testing the live app, spending the credits, verifying competitor prices, and holding your own opinions.
The assignment forbids AI-written answers/bug reports/competitive analysis, and shortlisted candidates get a **live walkthrough** — so own every sentence before sending.

### Checklist (and the exact file to edit)

1. **Your identity** — `src/data/profile.ts`
   - `name: "YOUR NAME"`, `email: "you@example.com"`, the three `links` (`href: "#"`).
   - `facts` (shown as chips in the hero) currently claim *"Account: Free tier + 1 credit pack"* and *"Devices: Desktop + iOS + 390px Android"*. Change them to what you actually used.

2. **Task 1 must be your own testing** — in the running page, Audit section:
   - Click **"Delete all examples"** to remove the 3 placeholder cards (they are deliberately excluded from the "findings logged" count and flagged in a yellow banner).
   - Answer the 46 probes as you test (P = pass, F = fail, B = blocked, plus a note with evidence). Each probe is a real question to check against the live app; the pass/fail is yours to decide.
   - Click **"Log a finding"** for every failure you can reproduce twice. Steps / expected / actual / impact / fix / evidence.
   - To remove the example cards from the code as well: `EXAMPLE_FINDINGS` in `src/lib/store.tsx` (around line 41) → set `findings: []` in `DEFAULT_STATE`.
   - Click **Markdown** and **CSV** in the findings toolbar to export your report, and **Save as PDF** (top-right or footer) for the print version. Do this before switching browser/machine or clearing site data — state is per-browser only.

3. **Credit ledger** — Method section, `#method` (`src/components/Method.tsx`).
   - Seven rows with planned image classes; fill in "test" and "outcome" as you spend the 7 credits. The counter chip honestly reads `0 / 7 credits logged` until you do.

4. **First-person claims that need to become true (or be edited)**
   - Hero lede (`src/components/Hero.tsx`): *"46 probes written before I opened the app"*, *"Seven credits spent on purpose"*; stat strip: 46 probes · 8 competitors · 16 fonts · 7 credits "every one accounted for".
   - `ENV` in `src/components/Method.tsx` (lines 6–15): product URL, "2 complimentary + 5 from the ₹30 pack (INTERNFEB27)", Chrome 131 / Windows 11, iOS Safari + Android Chrome 390×844, Fast 3G + 4× CPU throttle, "18–24 December 2026". Replace with your real devices, browser, dates and coupon/credit details.

5. **Task 2 — competitor facts** — `COMPETITORS` (lines ~123–246) and `WATCHLIST` (~247) in `src/data/content.ts`.
   - Prices/models/claims are directional as of **December 2026** and were not scraped from live pricing pages for this build. Verify each on the vendor's site before quoting a number, and add/remove products based on what you actually find.
   - The line *"Method: vendor pricing pages, product documentation and hands-on checks in December 2026"* in `src/components/Market.tsx` (~line 257) must describe what **you** did — edit or delete it.

6. **Tasks 3, 5, 6 — voice and judgement** — `src/data/content.ts`
   - `SCORECARD` (~line 297), `OPINION` (~305), `PLAN` (~340), `SUPPORT` (~373), `DECISIONS` (~392), `IMPACT` (~434).
   - These are structured drafts: they show the depth and format expected (one-way vs two-way doors, kill criteria, measurable targets). Rewrite them in your own words, with your own numbers and calls. If you cannot defend a claim in a live walkthrough, change it or cut it.
   - The same goes for the audit probe questions (`PROBES`, ~line 45) if you want to add your own.

7. **AI policy** — if the assignment says answers must be written by you, treat this repo as a scaffold, a working prototype and a layout system — not as final copy. Rewrite the prose sections before submitting.

8. **Finish** — `npm run build`, run `npm run preview`, export the PDF (and, if you like, the Markdown/CSV), and keep screenshots of anything you claim as evidence.

---

## The prototype (Task 4) — how it actually works

`src/lib/typeMatch.ts` is a real, client-side type-matching engine. No server, no upload, no mock data, no mock rankings.

1. **Analyse** the selected region: luminance → Otsu threshold → background colour from the modal colour of the selection's outer border ring (falls back to the whole-region mode if the border is too busy) → ink mask → largest text band → cap height, x-height, stroke width, serif tendency (foot-zone vs stem-zone horizontal run ratio, with a drop-off test), ink/background colour, ink coverage, contrast, line count.
2. **Rank** 16 bundled candidate faces on stroke weight, serif tendency, width (only once you type what the original text says), and a 48×48 normalised glyph correlation rendered in each face.
3. **Correct** — candidates preview on the actual image; click any row to try another face. Every swap is counted (`trials`).
4. **Composite** — cover colour, cap height, tracking, alignment, x/y nudge, opacity, print softness — then **Export PNG** (or Download edited image) at full working resolution.

- **Samples:** 4 posters are drawn on canvas in `src/lib/samples.ts` (coffee, gym, menu, certificate) with tagged headline regions and default replacement text. No external image assets.
- **Upload:** the file picker reads your own image locally (`URL.createObjectURL` → canvas, capped at 2400 px on the long edge), then you drag a box around one line of text. The image never leaves the browser.
- **Honest limits:** the matcher only chooses among the 16 faces listed in `FONTS`; it does not identify arbitrary fonts. Serif/sans detection is reliable on the calibration set (7 serif + 9 sans faces + 4 samples) but is a heuristic, and x-height reads close to cap height on all-caps headlines. Without the original text typed in, ranking uses measurements only (no glyph correlation, no width signal) and the top scores tend to tie.
- **Add a face:** append to `FONTS` in `src/lib/typeMatch.ts`, add its family + weight to the Google Fonts `<link>` in `index.html` (and extend `WEIGHT_STROKE` if you introduce a new weight).

Measured behaviour on the bundled samples (headless Chrome, after fonts load):

| Sample | Reads as | Top candidates (with default text entered) |
|---|---|---|
| Coffee poster "SLOW MORNING" | `#271d15` on `#efe4d6` · serif | Merriweather 75 · Roboto Slab 71 · Playfair Display 69 |
| Gym poster "NO EXCUSES" | `#fdfdfd` on `#131312` · sans (light on dark) | Anton 75 · Oswald 68 · Bebas Neue 64 |
| Menu "TODAY'S SPECIAL" | `#e5dec9` on `#12251c` · serif | Lora 70 · Libre Baskerville 68 · Playfair Display 64 |
| Certificate "AARAV MEHTA" | `#221a10` on `#f6f2e8` · serif | Cormorant Garamond 61 · Libre Baskerville 60 · Lora 58 |

---

## Optional QA (dev only)

The repo ships with the Playwright scripts used to verify the build. `playwright-core` is a devDependency and is not part of the site bundle.

```bash
npm run dev          # in one terminal (port 5173)
npm run qa           # full functional flow → prints JSON to stdout, writes shots/*.png + shots/typeinpic-audit-print.pdf
npm run qa:upload    # upload + drag flow (reuses e2e/dl/typeinpic-edit-gym.png written by `npm run qa`)
npm run shots        # regenerates the README screenshots in shots/readme/
```

The scripts drive your installed Google Chrome via `playwright-core`. If Chrome is elsewhere on your machine, edit the `CHROME` constant at the top of the script. What `npm run qa` checks:

- sample switch re-ranks and re-colours (gym is read as light-on-dark sans), trial click, accept, PNG export (checks PNG signature and 1200×900 dimensions)
- "New selection" → drag restores the before/after wipe and re-ranks
- probe + finding form → toast, stored count, Markdown content, survival across reload
- print-to-PDF, desktop (1440) and mobile (390) horizontal overflow, mobile nav scroll-spy
- zero console/page errors

`shots/readme/` holds the 20 screenshots embedded at the top of this README; `shots/` (ignored by git) holds the raw QA captures.

---

## Project structure

```
index.html                 Google Fonts link + root mount
src/
  App.tsx                  section order + scroll progress bar
  main.tsx                 entry
  styles/global.css        the whole design system, animations, print rules (no Tailwind)
  data/
    profile.ts             ← your name / role / links / hero facts
    content.ts             ← all written content: probes, competitors, opinion, plan, decisions
  lib/
    typeMatch.ts           analysis + ranking + composite engine (Task 4)
    samples.ts             4 canvas-drawn sample posters with tagged regions
    store.tsx              AuditProvider: probes, findings, ledger → localStorage
    exporters.ts           Markdown + CSV export
  components/
    Nav.tsx  Hero.tsx  Method.tsx  Audit.tsx  Market.tsx  Opinion.tsx
    Workbench.tsx  Plan30.tsx  Decisions.tsx  Footer.tsx  ui.tsx
e2e/
  qa.mjs                   full functional QA flow
  upload.mjs               upload + drag flow
  readme-shots.mjs         regenerates shots/readme/ for this README (`npm run shots`)
  export-pdf.mjs           headless PDF export (`npm run pdf`)
shots/readme/              screenshots embedded above (tracked in git)
shots/                     raw QA captures (git-ignored)
dist/                      production build (npm run build) — git-ignored; deploy via npm run build on Vercel/Netlify/Pages
```

## Notes

- Stack: Vite 5 + React 18 + TypeScript (strict) + `lucide-react`. No CSS framework, no animation library, no backend, no tracking. Artwork is generative (SVG/CSS/canvas), so there are no image assets to ship.
- Accessibility: semantic sections, labelled controls, keyboard-operable buttons/selects, `prefers-reduced-motion` disables entrance animations and smooth scroll.
- Print: the **PDF** button calls `window.print()`; `@media print` rules expand accordions and the workbench panel and hide interactive-only chrome. Choose "Save as PDF", A4, background graphics on.
- Data stays in the browser: `localStorage` is per browser + per origin. Export Markdown/CSV/PDF before clearing data or switching machines.
- Browser support: current Chrome, Edge, Safari, Firefox (canvas, pointer events, `backdrop-filter`).
- Deploying to GitHub Pages: the `base: "./"` Vite config already makes the build work from a repo sub-path — run `npm run build` and publish the `dist/` folder (e.g. with `actions/deploy-pages` or the `gh-pages` package). `dist/` is git-ignored on purpose.
