# Contact form for "Try the demo"

## What you'll get
- Clicking any "Try the demo" button (nav, hero, CTA section) opens a modal with **Name** and **Phone** fields.
- On submit, the contact is saved to the database and a thank-you confirmation replaces the form.
- Validation: name required (2–100 chars), phone required (basic phone format, 7–20 chars).
- Existing "Go to dashboard" hero button is unchanged and still links to `/dashboard`.

## Database
New table `leads`:
- `name` (text)
- `phone` (text)
- Anyone (including signed-out visitors) can insert, matching the current public posture of the app.
- Reads restricted (no public SELECT) so contact details aren't exposed via the public API.

## Technical details
- Create `src/components/DemoLeadDialog.tsx` using existing shadcn `Dialog`, `Input`, `Label`, `Button`, and `sonner` toast.
- Use `zod` + `react-hook-form` (both already in the template) for validation.
- Insert via `supabase.from("leads").insert(...)` from the browser client.
- In `src/routes/index.tsx`, replace the three `<a href="#start">Try the demo</a>` / dashboard CTA triggers with a `<DialogTrigger>` button wrapping the existing styling. The hero secondary "Go to dashboard" link stays as-is.
- Migration adds `leads` table with GRANT INSERT to `anon`/`authenticated`, RLS enabled, and an INSERT policy `WITH CHECK (true)`. No SELECT policy → reads blocked by default.

## Out of scope
- No admin view of submitted leads (can be added later).
- No SMS/email notifications.
- No authentication.
