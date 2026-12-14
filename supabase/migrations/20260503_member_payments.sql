-- supabase/migrations/20260503_member_payments.sql
-- Cash (bar) + bank transfer / card (ueberweisung / karte) payment tracking,
-- billing metadata on subscriptions, bank details on gym_settings, and reminder logs.

-- 1. Extend subscriptions with billing & contract metadata
ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS billing_day INT NOT NULL DEFAULT 1
    CHECK (billing_day BETWEEN 1 AND 28),
  ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS notice_period_days INT NOT NULL DEFAULT 30
    CHECK (notice_period_days >= 0),
  ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10, 2) NOT NULL DEFAULT 0
    CHECK (discount_amount >= 0),
  ADD COLUMN IF NOT EXISTS discount_reason TEXT;

-- 2. Extend gym_settings with bank transfer details (optional)
ALTER TABLE gym_settings
  ADD COLUMN IF NOT EXISTS bank_account_holder TEXT,
  ADD COLUMN IF NOT EXISTS bank_iban TEXT,
  ADD COLUMN IF NOT EXISTS bank_bic TEXT,
  ADD COLUMN IF NOT EXISTS bank_name TEXT,
  ADD COLUMN IF NOT EXISTS payment_instructions TEXT;

-- 3. member_payments table
CREATE TABLE IF NOT EXISTS member_payments (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gym_id           UUID REFERENCES gyms(id),
  profile_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subscription_id  UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
  year             INT NOT NULL,
  month            INT CHECK (month BETWEEN 1 AND 12), -- NULL for one-off payments
  payment_type     TEXT NOT NULL DEFAULT 'monthly'
                     CHECK (payment_type IN ('monthly', 'enrollment', 'exam_fee', 'event', 'gear', 'other')),
  description      TEXT,
  expected_amount  NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (expected_amount >= 0),
  amount           NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  status           TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'awaiting_confirmation', 'paid', 'partial', 'overdue', 'waived')),
  payment_method   TEXT CHECK (payment_method IN ('bar', 'ueberweisung', 'karte', 'sepa')),
  reference_code   TEXT,
  due_date         DATE,
  paid_at          TIMESTAMPTZ,
  received_by      UUID REFERENCES profiles(id) ON DELETE SET NULL,
  confirmed_by     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  confirmed_at     TIMESTAMPTZ,
  notes            TEXT,
  created_by       UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One monthly row per member/year/month/type
CREATE UNIQUE INDEX IF NOT EXISTS member_payments_unique_monthly
  ON member_payments(profile_id, year, month, payment_type)
  WHERE month IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_member_payments_profile ON member_payments(profile_id);
CREATE INDEX IF NOT EXISTS idx_member_payments_year    ON member_payments(year, month);
CREATE INDEX IF NOT EXISTS idx_member_payments_status  ON member_payments(status);
CREATE INDEX IF NOT EXISTS idx_member_payments_gym     ON member_payments(gym_id);

ALTER TABLE member_payments ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "payments_owner_all" ON member_payments FOR ALL
    USING (get_my_role() IN ('owner', 'developer'))
    WITH CHECK (get_my_role() IN ('owner', 'developer'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "payments_select_own" ON member_payments FOR SELECT
    USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "payments_staff_insert_cash" ON member_payments FOR INSERT
    WITH CHECK (
      get_my_role() IN ('coach', 'trainer')
      AND payment_method = 'bar'
      AND status = 'awaiting_confirmation'
      AND received_by = auth.uid()
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "payments_staff_select_received" ON member_payments FOR SELECT
    USING (
      get_my_role() IN ('coach', 'trainer')
      AND received_by = auth.uid()
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 4. payment_reminders table (prevents duplicate reminders & tracks history)
CREATE TABLE IF NOT EXISTS payment_reminders (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_id     UUID NOT NULL REFERENCES member_payments(id) ON DELETE CASCADE,
  profile_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  channel        TEXT NOT NULL CHECK (channel IN ('email', 'telegram', 'whatsapp', 'manual')),
  reminder_type  TEXT NOT NULL CHECK (reminder_type IN ('before_due', 'friendly', 'overdue', 'escalation')),
  sent_by        UUID REFERENCES profiles(id) ON DELETE SET NULL,
  sent_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes          TEXT
);

CREATE INDEX IF NOT EXISTS idx_payment_reminders_payment ON payment_reminders(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_reminders_profile ON payment_reminders(profile_id);

ALTER TABLE payment_reminders ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "reminders_owner_all" ON payment_reminders FOR ALL
    USING (get_my_role() IN ('owner', 'developer'))
    WITH CHECK (get_my_role() IN ('owner', 'developer'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "reminders_select_own" ON payment_reminders FOR SELECT
    USING (profile_id = auth.uid());
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
