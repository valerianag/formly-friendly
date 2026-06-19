DROP POLICY IF EXISTS "Anyone can submit a response" ON public.responses;
CREATE POLICY "Anyone can submit a response" ON public.responses
  FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.forms f WHERE f.id = responses.form_id));