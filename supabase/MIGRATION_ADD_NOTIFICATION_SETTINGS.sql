-- ============================================================================
-- LifeLedger AI — Browser Notifications Settings Migration
-- Run this script inside the Supabase SQL Editor.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.notification_settings (
  user_id             UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  routines_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  homework_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  goals_enabled       BOOLEAN NOT NULL DEFAULT TRUE,
  medications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  meetings_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  shopping_enabled    BOOLEAN NOT NULL DEFAULT TRUE,
  meals_enabled       BOOLEAN NOT NULL DEFAULT TRUE,
  emergency_enabled   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own settings
CREATE POLICY "own notification_settings"
  ON public.notification_settings FOR ALL
  USING (auth.uid() = user_id);

-- Create trigger for updated_at column
CREATE OR REPLACE TRIGGER notification_settings_updated_at
  BEFORE UPDATE ON public.notification_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Automatically create row for new user profile via custom trigger/hook
-- If row doesn't exist, endpoints will gracefully fallback insert on load
