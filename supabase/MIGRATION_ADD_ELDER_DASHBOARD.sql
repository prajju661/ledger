-- ============================================================================
-- LifeLedger AI — Elder Dashboard Widgets Migration
-- Run this script inside the Supabase SQL Editor.
-- ============================================================================

-- 1. Create elder_medications table
CREATE TABLE IF NOT EXISTS public.elder_medications (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL CHECK (char_length(name) <= 200),
  dosage        TEXT NOT NULL CHECK (char_length(dosage) <= 100),
  frequency     TEXT NOT NULL CHECK (char_length(frequency) <= 100),
  morning       BOOLEAN NOT NULL DEFAULT FALSE,
  afternoon     BOOLEAN NOT NULL DEFAULT FALSE,
  evening       BOOLEAN NOT NULL DEFAULT FALSE,
  night         BOOLEAN NOT NULL DEFAULT FALSE,
  reminder_time TIME NOT NULL,
  start_date    DATE NOT NULL,
  end_date      DATE,
  notes         TEXT CHECK (char_length(notes) <= 1000),
  status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'paused')),
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.elder_medications ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own medications
CREATE POLICY "own elder_medications"
  ON public.elder_medications FOR ALL
  USING (auth.uid() = user_id);

-- Create trigger for updated_at column
CREATE OR REPLACE TRIGGER elder_medications_updated_at
  BEFORE UPDATE ON public.elder_medications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX IF NOT EXISTS elder_medications_user_id_idx ON public.elder_medications(user_id);
CREATE INDEX IF NOT EXISTS elder_medications_status_idx ON public.elder_medications(status);


-- 2. Create health_metrics table
CREATE TABLE IF NOT EXISTS public.health_metrics (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  metric_type   TEXT NOT NULL CHECK (metric_type IN ('blood_pressure', 'heart_rate', 'blood_sugar', 'weight', 'sleep_hours', 'water_intake', 'mood', 'energy_level')),
  value         TEXT NOT NULL CHECK (char_length(value) <= 100),
  date          DATE NOT NULL,
  time          TEXT NOT NULL,
  notes         TEXT CHECK (char_length(notes) <= 1000),
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.health_metrics ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own health metrics
CREATE POLICY "own health_metrics"
  ON public.health_metrics FOR ALL
  USING (auth.uid() = user_id);

-- Create trigger for updated_at column
CREATE OR REPLACE TRIGGER health_metrics_updated_at
  BEFORE UPDATE ON public.health_metrics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX IF NOT EXISTS health_metrics_user_id_idx ON public.health_metrics(user_id);
CREATE INDEX IF NOT EXISTS health_metrics_date_idx ON public.health_metrics(date);
CREATE INDEX IF NOT EXISTS health_metrics_type_idx ON public.health_metrics(metric_type);
