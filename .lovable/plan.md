# Form Builder Landing Page

## Goal
Replace the placeholder homepage with a visually intentional landing page for a form builder app, inspired by Typeform's clean, friendly aesthetic.

## Scope
- Only the landing page (`/`). No additional routes, auth, or backend.
- Use existing shadcn/ui components and Tailwind design tokens.

## Plan

### 1. Update root metadata
- Update `src/routes/__root.tsx` and `src/routes/index.tsx` `<head>` with the app name ("FormFlow" or similar) and a real description.

### 2. Create landing page sections
Create the following sections directly in `src/routes/index.tsx`:

**Hero**
- Headline: "Build forms people actually want to fill out"
- Subheadline: one sentence on conversational, beautiful forms
- Primary CTA button: "Try a demo" (non-functional for now, as requested)
- Clean, centered layout with generous whitespace

**Features**
- 3–4 feature cards with icons from `lucide-react`
- Examples: drag-and-drop builder, conditional logic, beautiful templates, real-time analytics
- Use `Card` or custom styled containers

**CTA Footer**
- Closing headline + the same "Try a demo" button
- Simple, focused, no distractions

### 3. Visual direction
- Light theme, friendly and approachable
- Use the existing design system tokens (`--color-primary`, `--color-muted-foreground`, etc.)
- Rounded corners, soft shadows, ample padding
- Keep it simple: no gradients, no heavy imagery, no animations beyond subtle hover states

## Files to modify
- `src/routes/index.tsx` — full landing page content
- `src/routes/__root.tsx` — update title and meta description
