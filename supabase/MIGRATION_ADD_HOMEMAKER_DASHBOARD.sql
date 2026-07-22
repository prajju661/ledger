-- ============================================================================
-- LifeLedger AI — Homemaker Dashboard Widgets Migration
-- Run this script inside the Supabase SQL Editor.
-- ============================================================================

-- 1. Create shopping_lists table (Each row represents a shopping item)
CREATE TABLE IF NOT EXISTS public.shopping_lists (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        TEXT NOT NULL CHECK (char_length(name) <= 150),
  category    TEXT NOT NULL CHECK (char_length(category) <= 100),
  quantity    TEXT NOT NULL CHECK (char_length(quantity) <= 50),
  purchased   BOOLEAN NOT NULL DEFAULT FALSE,
  notes       TEXT CHECK (char_length(notes) <= 500),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.shopping_lists ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own shopping list items
CREATE POLICY "own shopping_lists"
  ON public.shopping_lists FOR ALL
  USING (auth.uid() = user_id);

-- Create trigger for updated_at column
CREATE OR REPLACE TRIGGER shopping_lists_updated_at
  BEFORE UPDATE ON public.shopping_lists
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX IF NOT EXISTS shopping_lists_user_id_idx ON public.shopping_lists(user_id);
CREATE INDEX IF NOT EXISTS shopping_lists_purchased_idx ON public.shopping_lists(purchased);


-- 2. Create meal_plans table (Each row represents a meal entry)
CREATE TABLE IF NOT EXISTS public.meal_plans (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day         TEXT NOT NULL CHECK (day IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  meal_type   TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  title       TEXT NOT NULL CHECK (char_length(title) <= 200),
  description TEXT CHECK (char_length(description) <= 500),
  status      TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'completed')),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.meal_plans ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own meal plans
CREATE POLICY "own meal_plans"
  ON public.meal_plans FOR ALL
  USING (auth.uid() = user_id);

-- Create trigger for updated_at column
CREATE OR REPLACE TRIGGER meal_plans_updated_at
  BEFORE UPDATE ON public.meal_plans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX IF NOT EXISTS meal_plans_user_id_idx ON public.meal_plans(user_id);
CREATE INDEX IF NOT EXISTS meal_plans_day_idx ON public.meal_plans(day);


-- 3. Create household_transactions table (Lightweight expense tracker)
CREATE TABLE IF NOT EXISTS public.household_transactions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL CHECK (char_length(title) <= 200),
  category    TEXT NOT NULL CHECK (char_length(category) <= 100),
  amount      NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  date        DATE NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.household_transactions ENABLE ROW LEVEL SECURITY;

-- Create policy so users can manage their own transactions
CREATE POLICY "own household_transactions"
  ON public.household_transactions FOR ALL
  USING (auth.uid() = user_id);

-- Create trigger for updated_at column
CREATE OR REPLACE TRIGGER household_transactions_updated_at
  BEFORE UPDATE ON public.household_transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX IF NOT EXISTS household_transactions_user_id_idx ON public.household_transactions(user_id);
CREATE INDEX IF NOT EXISTS household_transactions_date_idx ON public.household_transactions(date);
