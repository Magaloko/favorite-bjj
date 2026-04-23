-- Timer sessions + feedback tables for the BJJ gym training timer

CREATE TABLE public.timer_sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  exercise_name text,
  round_count   int NOT NULL,
  round_duration_s int NOT NULL,
  rest_duration_s  int NOT NULL DEFAULT 0,
  completed_rounds int NOT NULL DEFAULT 0,
  started_at    timestamptz NOT NULL DEFAULT now(),
  ended_at      timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.timer_sessions ENABLE ROW LEVEL SECURITY;

-- Authenticated users can see their own sessions; anonymous sessions are insert-only
CREATE POLICY "own timer sessions read" ON public.timer_sessions
  FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "insert timer session" ON public.timer_sessions
  FOR INSERT WITH CHECK (profile_id = auth.uid() OR profile_id IS NULL);

CREATE POLICY "update own timer session" ON public.timer_sessions
  FOR UPDATE USING (profile_id = auth.uid());

-- Staff can read all sessions for statistics
CREATE POLICY "staff read timer sessions" ON public.timer_sessions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('coach', 'owner', 'developer')
    )
  );

CREATE TABLE public.timer_feedback (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  uuid NOT NULL REFERENCES public.timer_sessions(id) ON DELETE CASCADE,
  rating      int CHECK (rating BETWEEN 1 AND 5),
  note        text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.timer_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "insert feedback" ON public.timer_feedback
  FOR INSERT WITH CHECK (true);

CREATE POLICY "read own feedback" ON public.timer_feedback
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.timer_sessions ts
      WHERE ts.id = session_id AND ts.profile_id = auth.uid()
    )
  );

CREATE POLICY "staff read feedback" ON public.timer_feedback
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
      AND p.role IN ('coach', 'owner', 'developer')
    )
  );

-- Index for stats queries
CREATE INDEX idx_timer_sessions_profile ON public.timer_sessions(profile_id, started_at DESC);
CREATE INDEX idx_timer_sessions_created ON public.timer_sessions(created_at DESC);
