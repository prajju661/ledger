-- ============================================================================
-- LifeLedger AI — Child Homework Migration
-- Run this script inside the Supabase SQL Editor.
-- ============================================================================

-- Create child_homework table
CREATE TABLE IF NOT EXISTS public.child_homework (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject     TEXT NOT NULL CHECK (char_length(subject) <= 100),
  title       TEXT NOT NULL CHECK (char_length(title) <= 200),
  description TEXT,
  due_date    DATE NOT NULL,
  priority    TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.child_homework ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own homework
CREATE POLICY "own child_homework"
  ON public.child_homework FOR ALL
  USING (auth.uid() = user_id);

-- Create triggers for updated_at column
CREATE OR REPLACE TRIGGER child_homework_updated_at
  BEFORE UPDATE ON public.child_homework
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX IF NOT EXISTS child_homework_user_id_idx ON public.child_homework(user_id);
CREATE INDEX IF NOT EXISTS child_homework_due_date_idx ON public.child_homework(due_date);
