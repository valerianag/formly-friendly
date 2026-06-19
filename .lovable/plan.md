# Forms with questions, public fill, and responses

Three pieces in one go: a question editor, a public fill-out page, and a responses view for the owner.

## Database

**`questions`** — owner-managed, publicly readable (so respondents can render the form)
- `id uuid pk`
- `form_id uuid` FK `forms(id)` `ON DELETE CASCADE`
- `type text check (type in ('text','multiple_choice','rating'))`
- `label text not null`
- `options jsonb not null default '{}'::jsonb` — `{ choices: string[] }` for multiple_choice; `{ max: 5 }` for rating; `{}` for text
- `position int not null default 0`
- `created_at timestamptz default now()`

**`responses`** — public-writable, owner-only readable, anonymous
- `id uuid pk`
- `form_id uuid` FK `forms(id)` `ON DELETE CASCADE`
- `answers jsonb not null` — `{ [questionId]: value }`
- `submitted_at timestamptz default now()`
- No respondent identity stored.

**`forms` policy update**
- Re-grant `SELECT` on `forms` to `anon` and add a `FOR SELECT TO anon, authenticated USING (true)` policy alongside the existing owner policy, so the public fill page can fetch a form's title/description by id. Existing forms keep working — the new owner column already defaults to `auth.uid()`.

**RLS on new tables**
- `questions`: SELECT for `anon` + `authenticated` (anyone with the link); INSERT/UPDATE/DELETE only when `form_id` belongs to `auth.uid()` (subquery on `forms`).
- `responses`: INSERT for `anon` + `authenticated` (anyone can submit); SELECT only when the form belongs to `auth.uid()`. No UPDATE/DELETE for anyone except `service_role`.

GRANTs on both new tables: `anon` per the SELECT/INSERT scopes above, full DML for `authenticated`, all for `service_role`.

## Routes

```
src/routes/
  _authenticated/
    dashboard.tsx                              -- list of forms (existing, extended)
    dashboard.forms.$formId.tsx                -- form editor (title, description, questions)
    dashboard.forms.$formId.responses.tsx      -- responses list (owner only)
  forms.$formId.tsx                            -- public fill page (no auth)
```

## Part 1 — Form editor (`/dashboard/forms/$formId`)

Logged-in only. Loads the form + its questions ordered by `position`.

- Title + description fields, save on blur (UPDATE forms).
- Questions list: each row has type badge, editable label, type-specific config (choices for multiple_choice, max-stars for rating), and Up / Down / Delete buttons.
- "Add question" menu with three options: Text, Multiple choice, Rating.
- Reorder with up/down buttons that swap `position` with the neighbor.
- "Preview" toggle that renders the same component used by the public page, against the in-memory questions, so the creator sees the respondent view without leaving the editor.
- "Open public link" + "Copy link" using `window.location.origin + "/forms/" + formId`.

Dashboard list (existing) gets per-form: response count (single aggregated query), Share link button (copy via `navigator.clipboard.writeText`), View responses button, Edit button linking into the editor.

## Part 2 — Public fill page (`/forms/$formId`)

Public, no auth. Uses the browser Supabase client — RLS allows anon SELECT on forms/questions and INSERT on responses.

- Loader fetches form + questions ordered by position. `notFound()` if the form id is missing.
- Renders title, description, then each question with its control:
  - text → `<input>` / `<textarea>`
  - multiple_choice → radio group of `options.choices`
  - rating → 1..`options.max` star buttons
- Submit builds `{ [questionId]: value }`, inserts one row into `responses`, then swaps to a thank-you panel ("Thanks — your response was saved.").
- No user identity is read or stored.
- Required validation only enforces non-empty answers client-side; server-side we keep schema permissive so respondents can skip optional questions later.

## Part 3 — Responses page (`/dashboard/forms/$formId/responses`)

Logged-in only; RLS on `responses` already enforces owner-only.

- Loads form + questions + responses (ordered by `submitted_at desc`).
- Each response: timestamp header + a list of `question label → answer` rows. For multiple_choice / rating, render the selected value; for text, render the string.
- Empty state: "No responses yet. Share your form to start collecting answers."
- Header includes the same Share link button.

## Out of scope

- No drag-and-drop (up/down buttons per the spec's "or").
- No question deletion confirmation modal — single-step delete with undo toast.
- No required/optional toggle, no per-question validation rules, no logic/branching.
- No CSV export, no per-response detail page.
- No changes to auth, the demo lead dialog, or the landing page.
