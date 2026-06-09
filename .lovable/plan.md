# Premium Redesign — FormFlow Landing

## Locked design tokens
- Palette: deep emerald `#064e3b`, emerald `#0d7a5f`, gold `#c9a84c`, cream `#f5f0e0`
- Headings: Syne (Google Fonts)
- Body: Plus Jakarta Sans (Google Fonts)
- Layout: full-width stacked cinematic bands

## Direction: "Emerald Theater"
Editorial, gallery-like, high-contrast. Dark emerald hero with gold accents, alternating cream/emerald bands below — feels like a luxury brand book, not a SaaS template.

## Changes

### 1. Fonts + tokens (`src/routes/__root.tsx` + `src/styles.css`)
- Add Google Fonts `<link>` for Syne (600/700/800) and Plus Jakarta Sans (400/500/600) in `__root.tsx` head().
- In `styles.css`, add `--font-display: "Syne"` and `--font-sans: "Plus Jakarta Sans"` under `@theme`.
- Override semantic tokens to Emerald Prestige:
  - `--background: #f5f0e0` (cream), `--foreground: #064e3b`
  - `--primary: #064e3b`, `--primary-foreground: #f5f0e0`
  - `--secondary: #0d7a5f`, accent gold `#c9a84c`
  - Add custom tokens: `--color-gold`, `--color-emerald-deep`, `--color-emerald`, `--color-cream`
- Set body font to Plus Jakarta, add base `font-display` for headings.

### 2. Landing page (`src/routes/index.tsx`)
Full-width cinematic bands, each spanning 100vw with internal max-w container:

- **Nav band** (cream): wordmark in Syne, gold dot accent, ghost link, slim "Try the demo" pill (emerald outline).
- **Hero band** (deep emerald `#064e3b`, cream text): top eyebrow "FORM BUILDER · EST. 2026" with gold rule. Oversized Syne headline (clamp ~72–120px) with one phrase set in italic gold. Subhead in Plus Jakarta light cream. Two CTAs: solid gold "Try the demo" + ghost cream "See a sample". Bottom row: 3 inline stat/proof points separated by gold dots ("4.9 avg rating · 12k+ forms shipped · No-code").
- **Marquee strip** (gold band, thin): scrolling small-caps logos / phrases ("Surveys · NPS · Onboarding · Lead capture · Feedback · Quizzes").
- **Features band** (cream): section eyebrow + Syne section title. 4 features as full-width horizontal rows separated by hairline gold rules. Each row: big gold numeral (01–04) on left, title in Syne, body in Plus Jakarta on right, Lucide icon emerald. Generous vertical padding.
- **Showcase band** (emerald `#0d7a5f`): a quote-style pull statement in oversized Syne italic, gold opening quote mark, attribution small-caps.
- **CTA band** (deep emerald): centered Syne headline, single solid gold CTA, micro-copy in cream/60.
- **Footer band** (cream): wordmark left, copyright center, tiny links right; gold hairline top border.

### 3. Micro-details
- Hairline 1px gold borders (`border-gold/40`) instead of default border.
- Buttons: solid gold w/ deep-emerald text for primary; emerald outline for secondary. Subtle translate on hover.
- Add small uppercase tracking-widest labels everywhere ("section / 02").
- Replace emoji-ish sparkle logo with a minimal gold monogram mark (Syne "F" in a thin emerald square w/ gold corner).

## Files
- `src/routes/__root.tsx` — add Google Fonts link tags
- `src/styles.css` — palette overrides, font tokens, gold utility color
- `src/routes/index.tsx` — full rewrite into cinematic bands
