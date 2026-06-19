# Minimal Warm Stone Redesign

Apply the selected "Warm stone" direction across the landing page, dashboard, and demo lead dialog. Strip the current colorful/gradient styling for a calm, neutral, paper-like feel.

## Visual language

- Background: `#F9F8F6` (warm off-white)
- Foreground: stone-900 for text, stone-600 for body, stone-500/400 for meta
- Accent: stone-900 (no purple/blue/gradients)
- Borders: stone-200 hairlines, no heavy shadows
- Type: Inter, weights 300/400/500/600. Headings use light + medium mix for the editorial feel.
- Radius: rounded-xl/2xl
- Eyebrow labels: 11px uppercase, tracking-[0.2em], stone-500

## Token updates (`src/styles.css`)

Replace existing color tokens (background, foreground, primary, secondary, muted, accent, border, card, ring) with stone-based oklch values matching the prototype. Remove gradient and glow tokens or neutralize them. Keep semantic names so shadcn components stay wired.

## Landing page (`src/routes/index.tsx`)

- Top nav: just wordmark + minimal text links (Features, Dashboard, "Try the demo"). No colored buttons.
- Hero: small stone-900 circular icon, eyebrow "Now available", large light-weight headline with one bold span, short stone-600 paragraph, two stacked CTAs (primary stone-900 "Try the demo" → opens dialog; ghost border "Go to dashboard" → /dashboard).
- Replace existing colorful sections with simple stone-toned sections: features as plain bordered cards (no gradient backgrounds), quiet section dividers.
- Remove decorative blurs/gradients.

## Dashboard (`src/routes/dashboard.tsx`)

- Match same background, type scale, and button styles.
- Heading "Dashboard" in light + medium serif-like Inter mix; eyebrow above.
- Form card: white surface, stone-200 border, no shadow stack.
- Saved forms list: minimal rows separated by stone-100 dividers.

## Demo lead dialog (`src/components/DemoLeadDialog.tsx`)

- Restyle inputs and buttons to match (stone-900 primary button, stone borders, no purple).
- Keep all existing form/validation/Supabase logic untouched.

## Out of scope

- No changes to data fetching, routes, schemas, or business logic.
- No new pages, no new dependencies (Inter already loadable via existing setup; if not present, add a `<link>` in `__root.tsx` head).
