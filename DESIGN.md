# The Yield Stack: The Zurich Clearinghouse Design System

## 1. Visual Direction & Editorial Lineage
**Persona:** *The Zurich Clearinghouse* (*Swiss International Typographic Style* + *Works in Progress* + *Stripe Press*).
*The Yield Stack* is an independent macro-fintech monograph and research publication. Every visual choice rejects generic SaaS/AI templates: zero rounded pill badges, zero floating drop-shadow cards, zero dark-slate gradients. Structure is created purely through monumental typographic hierarchy, strict `1px` and `2px` hairline rules, a fixed `240px` left marginalia rail, and generous archival paper whitespace.

---

## 2. Color Tokens (WCAG AA+)

### Archival Cotton (Default Print-on-Web Mode)
- `--bg`: `#FAF9F5` (Archival cotton paper canvas)
- `--surface-1`: `#F3F1EA` (Subtle recessed table header / quote surface)
- `--surface-2`: `#FFFFFF` (Crisp input & framed media mount)
- `--ink`: `#0E0E0E` (Primary jet ink, >18:1 contrast on `--bg`)
- `--ink-secondary`: `#2E2E2A` (Long-form body copy, >12:1 contrast)
- `--ink-muted`: `#575751` (Marginalia, captions, metadata, >6.5:1 contrast)
- `--rule`: `#D8D6CE` (Subtle `1px` hairline dividers)
- `--rule-strong`: `#0E0E0E` (Primary `2px` structural section dividers)
- `--accent`: `#C83219` (Swiss Vermilion: issue codes, active nav underline, subscribe CTA, key anomaly metrics)
- `--accent-ink`: `#FAF9F5` (Text on vermilion buttons)
- `--signal-ok`: `#15614A` (Confirmed subscription / positive structural signal)

### Ink Desk (Optional Night Reading Mode via `[data-theme="dark"]`)
- `--bg`: `#111110` (Matte archival charcoal, never blue-slate)
- `--surface-1`: `#1A1A18`
- `--surface-2`: `#222220`
- `--ink`: `#F4F3EE`
- `--ink-secondary`: `#CECDC6`
- `--ink-muted`: `#97968E`
- `--rule`: `#2E2E2B`
- `--rule-strong`: `#E8E6DE`
- `--accent`: `#E8543B`
- `--accent-ink`: `#111110`
- `--signal-ok`: `#34B388`

---

## 3. Typography Pairing & Reading Measure
- **Display & Headlines:** `Inter Tight` (weights `600`, `700`, `800`, tight `-0.03em` letter-spacing, `1.02`–`1.15` line-height).
- **Long-Form Prose:** `Newsreader` (optical serif, `1.125rem`, `line-height: 1.72`, capped strictly at `64ch` reading measure).
- **Marginalia, Issue Codes, Nav & Financial Data:** `IBM Plex Mono` (`400`, `500`, `600`) with `font-variant-numeric: tabular-nums` enforced across all edition IDs (`017`, `YS-17`), basis points (`+29 bps`), yields (`16.99%`), and dates.

---

## 4. Grid Architecture & Anti-SaaS Rules
- **Corner Radius:** Strictly `0px` everywhere (buttons, inputs, images, tables, figures, dialogs).
- **Elevation:** Zero `box-shadow`s. Hierarchy is expressed strictly via hairline rules (`1px solid var(--rule)` and `2px solid var(--rule-strong)`).
- **Signature 2-Column Spread (`240px 1fr`, `48px` gap on desktop, collapses cleanly to 1 column at `<= 960px`):**
  - **Left Rail (`240px`):** Oversized `76px` issue numeral (`017`), `ISSUE / MONOGRAPH` vermilion kicker, hairline metadata ledger (`DATE`, `PILLAR`, `LENGTH`, `FIGURES`), and sticky Table of Contents on reader pages.
  - **Main Column (`1fr`):** Monumental `Inter Tight` headline, `Newsreader` lead deck, crisp `READ ISSUE` solid ink CTA + vermilion underlined `READ PLAIN-ENGLISH EDITION` link, framed `1px` cover plate paired with tabular macro stat rail, integrated hairline dispatch subscription strip, and numbered horizontal monograph rows (`YS-16`, `YS-09`, `YS-10`).

---

## 5. Accessibility & Editorial Invariants
- **Zero Em Dashes (`—`):** Enforced across every article, UI label, metadata line, and email template.
- **Accessibility:** `:focus-visible` `2px solid var(--accent)`, skip-to-content link, `aria-live="polite"` subscribe feedback, native `<dialog closedby="any">` diagram lightbox with backdrop-click fallback, and `prefers-reduced-motion` support.
