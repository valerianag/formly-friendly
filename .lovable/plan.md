# Auth + per-user dashboard

Add email/password authentication and scope the existing dashboard so each user only sees their own forms. No profiles table — welcome users by email.

## Database

Migration on `public.forms`:
- Add `user_id uuid` column referencing the auth user, `NOT NULL`, default `auth.uid()` so inserts auto-fill it.
- Drop the existing public RLS policies (`Anyone can create forms`, `Anyone can view forms`).
- Add policies scoped to `auth.uid() = user_id` for SELECT, INSERT, UPDATE, DELETE — authenticated only.
- Update GRANTs to remove `anon` (only `authenticated` + `service_role`).
- Backfilling existing rows: there's no owner for them, so they'll be deleted in the migration (the user said the dashboard is the only way they're created and we're shifting model).

## Auth configuration

- Enable email/password (default). Auto-confirm email signups so users can log in immediately after signup without a confirmation email — this matches "after signing up, users should be logged in automatically".
- Disable anonymous sign-ups.
- No social providers (user asked for email + password only).

## Routes

Use the integration-managed `_authenticated` layout pattern.

- `src/routes/auth.tsx` — single public page with two tabs (Login / Signup). Email + password fields, Zod validation, calls `supabase.auth.signInWithPassword` / `signUp`. On success navigates to `/dashboard`. Already-signed-in users get redirected to `/dashboard` from `beforeLoad`.
- Move `src/routes/dashboard.tsx` → `src/routes/_authenticated/dashboard.tsx`. Same UI as today (title + description form, list of forms newest-first), but:
  - Welcome heading: "Welcome, {user.email}".
  - Forms query now naturally returns only the user's rows because of RLS.
  - Insert no longer needs to set `user_id` (DB default fills it).
  - Add a "Sign out" button in the header that calls `supabase.auth.signOut()` and navigates to `/auth`.
- Create `src/routes/_authenticated/route.tsx` if not present (managed pathless gate; `ssr:false`, redirects unauthenticated users to `/auth`).

## Landing page

- Replace the "Dashboard" nav link and hero "Go to dashboard" CTA targets — they continue to point at `/dashboard`. The auth gate sends signed-out visitors to `/auth` automatically; signed-in visitors land on the dashboard. No copy changes needed.

## Out of scope

- Form questions / fields editor (coming tomorrow).
- Profiles table, display names, avatars.
- Password reset, magic links, social login.
- Changing the demo `leads` flow.
