-- ============================================================================
-- LifeLedger AI — Professional Dashboard Widgets Migration
-- Run this script inside the Supabase SQL Editor.
-- ============================================================================

-- Create professional_tasks table
CREATE TABLE IF NOT EXISTS public.professional_tasks (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL CHECK (char_length(title) <= 200),
  description TEXT,
  priority    TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
  due_date    DATE NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.professional_tasks ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own tasks
CREATE POLICY "own professional_tasks"
  ON public.professional_tasks FOR ALL
  USING (auth.uid() = user_id);

-- Create triggers for updated_at column
CREATE OR REPLACE TRIGGER professional_tasks_updated_at
  BEFORE UPDATE ON public.professional_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX IF NOT EXISTS professional_tasks_user_id_idx ON public.professional_tasks(user_id);
CREATE INDEX IF NOT EXISTS professional_tasks_due_date_idx ON public.professional_tasks(due_date);


-- Create professional_meetings table
CREATE TABLE IF NOT EXISTS public.professional_meetings (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL CHECK (char_length(title) <= 200),
  date        DATE NOT NULL,
  time        TEXT NOT NULL, -- Storing time as string (e.g. '14:30') for simple input handling
  location    TEXT CHECK (char_length(location) <= 200),
  notes       TEXT CHECK (char_length(notes) <= 1000),
  status      TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed', 'cancelled')),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.professional_meetings ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own meetings
CREATE POLICY "own professional_meetings"
  ON public.professional_meetings FOR ALL
  USING (auth.uid() = user_id);

-- Create triggers for updated_at column
CREATE OR REPLACE TRIGGER professional_meetings_updated_at
  BEFORE UPDATE ON public.professional_meetings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX IF NOT EXISTS professional_meetings_user_id_idx ON public.professional_meetings(user_id);
CREATE INDEX IF NOT EXISTS professional_meetings_date_idx ON public.professional_meetings(date);
