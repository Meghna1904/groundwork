CREATE TABLE IF NOT EXISTS public.study_progress (
  user_id text PRIMARY KEY,
  revision integer NOT NULL CHECK (revision > 0),
  snapshot jsonb NOT NULL CHECK (jsonb_typeof(snapshot) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT study_progress_size CHECK (octet_length(snapshot::text) <= 2097152)
);

ALTER TABLE public.study_progress ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'study_progress' AND policyname = 'own_study_progress'
  ) THEN
    CREATE POLICY own_study_progress ON public.study_progress
      USING (user_id = current_setting('groundwork.user_id', true))
      WITH CHECK (user_id = current_setting('groundwork.user_id', true));
  END IF;
END
$$;
