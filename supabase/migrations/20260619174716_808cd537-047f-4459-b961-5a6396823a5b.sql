-- =========================================================================
-- Open SELECT on forms so the public /forms/:id page works.
-- The dashboard list will explicitly filter by user_id, so this does not
-- leak other users' forms in the UI.
-- =========================================================================
GRANT SELECT ON public.forms TO anon;

CREATE POLICY "Anyone with the link can view a form"
  ON public.forms FOR SELECT
  TO anon, authenticated
  USING (true);

-- =========================================================================
-- questions
-- =========================================================================
CREATE TABLE public.questions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  form_id uuid NOT NULL REFERENCES public.forms(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('text', 'multiple_choice', 'rating')),
  label text NOT NULL,
  options jsonb NOT NULL DEFAULT '{}'::jsonb,
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX questions_form_id_position_idx
  ON public.questions(form_id, position);

GRANT SELECT ON public.questions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.questions TO authenticated;
GRANT ALL ON public.questions TO service_role;

ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view questions"
  ON public.questions FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Owners can insert questions"
  ON public.questions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.forms f
      WHERE f.id = questions.form_id AND f.user_id = auth.uid()
    )
  );

CREATE POLICY "Owners can update questions"
  ON public.questions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.forms f
      WHERE f.id = questions.form_id AND f.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.forms f
      WHERE f.id = questions.form_id AND f.user_id = auth.uid()
    )
  );

CREATE POLICY "Owners can delete questions"
  ON public.questions FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.forms f
      WHERE f.id = questions.form_id AND f.user_id = auth.uid()
    )
  );

-- =========================================================================
-- responses
-- =========================================================================
CREATE TABLE public.responses (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  form_id uuid NOT NULL REFERENCES public.forms(id) ON DELETE CASCADE,
  answers jsonb NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX responses_form_id_submitted_at_idx
  ON public.responses(form_id, submitted_at DESC);

GRANT INSERT ON public.responses TO anon;
GRANT SELECT, INSERT ON public.responses TO authenticated;
GRANT ALL ON public.responses TO service_role;

ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a response (intentional: public form fill).
CREATE POLICY "Anyone can submit a response"
  ON public.responses FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Only the form's owner can read responses.
CREATE POLICY "Form owners can view responses"
  ON public.responses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.forms f
      WHERE f.id = responses.form_id AND f.user_id = auth.uid()
    )
  );