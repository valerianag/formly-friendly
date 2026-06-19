-- Drop existing public policies
DROP POLICY IF EXISTS "Anyone can create forms" ON public.forms;
DROP POLICY IF EXISTS "Anyone can view forms" ON public.forms;

-- Remove any pre-existing rows (no owner to assign)
DELETE FROM public.forms;

-- Add owner column
ALTER TABLE public.forms
  ADD COLUMN user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS forms_user_id_idx ON public.forms(user_id);

-- Tighten grants
REVOKE ALL ON public.forms FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.forms TO authenticated;
GRANT ALL ON public.forms TO service_role;

-- Per-user policies
CREATE POLICY "Users can view their own forms"
  ON public.forms FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own forms"
  ON public.forms FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own forms"
  ON public.forms FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own forms"
  ON public.forms FOR DELETE TO authenticated
  USING (auth.uid() = user_id);