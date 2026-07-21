-- ============================================================================
-- LifeLedger AI: Add Family Sharing Support
-- Migration Script for Supabase
-- ============================================================================

-- Step 1: Add email column to profiles table if it does not exist
-- ─────────────────────────────────────────────────────────────────────────
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;

-- Step 2: Backfill existing emails from auth.users
-- ─────────────────────────────────────────────────────────────────────────
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id AND p.email IS NULL;

-- Step 3: Update new user trigger to automatically copy email on signup
-- ─────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 4: Create family_connections table
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.family_connections (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  member_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status        TEXT NOT NULL CHECK (status IN ('pending', 'accepted')),
  relationship  TEXT,
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_connection UNIQUE (owner_id, member_id)
);

-- Step 5: Create shared_permissions table
-- ─────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.shared_permissions (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  connection_id   UUID NOT NULL REFERENCES public.family_connections(id) ON DELETE CASCADE,
  grantor_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  share_routines  BOOLEAN NOT NULL DEFAULT FALSE,
  share_medicines BOOLEAN NOT NULL DEFAULT FALSE,
  share_emergency BOOLEAN NOT NULL DEFAULT FALSE,
  share_goals     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT unique_grantor UNIQUE (connection_id, grantor_id)
);

-- Step 6: Create triggers for updated_at tracking
-- ─────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS connections_updated_at ON public.family_connections;
CREATE TRIGGER connections_updated_at
  BEFORE UPDATE ON public.family_connections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS permissions_updated_at ON public.shared_permissions;
CREATE TRIGGER permissions_updated_at
  BEFORE UPDATE ON public.shared_permissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Step 7: Create database trigger to automatically seed default permissions
-- ─────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_new_connection()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.shared_permissions (connection_id, grantor_id)
  VALUES 
    (NEW.id, NEW.owner_id),
    (NEW.id, NEW.member_id)
  ON CONFLICT (connection_id, grantor_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_connection_created ON public.family_connections;
CREATE TRIGGER on_connection_created
  AFTER INSERT ON public.family_connections
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_connection();

-- Step 8: Backfill default permissions for existing connections
-- ─────────────────────────────────────────────────────────────────────────
INSERT INTO public.shared_permissions (connection_id, grantor_id)
SELECT id, owner_id FROM public.family_connections
ON CONFLICT DO NOTHING;

INSERT INTO public.shared_permissions (connection_id, grantor_id)
SELECT id, member_id FROM public.family_connections
ON CONFLICT DO NOTHING;

-- Step 9: Create database indexes
-- ─────────────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS connections_owner_idx ON public.family_connections(owner_id);
CREATE INDEX IF NOT EXISTS connections_member_idx ON public.family_connections(member_id);
CREATE INDEX IF NOT EXISTS permissions_connection_idx ON public.shared_permissions(connection_id);

-- Step 10: Enable Row Level Security (RLS)
-- ─────────────────────────────────────────────────────────────────────────
ALTER TABLE public.family_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_permissions ENABLE ROW LEVEL SECURITY;

-- Step 11: RLS policies for family_connections
-- ─────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Users can view their own connections" ON public.family_connections;
CREATE POLICY "Users can view their own connections"
  ON public.family_connections FOR SELECT
  USING (auth.uid() = owner_id OR auth.uid() = member_id);

DROP POLICY IF EXISTS "Users can create connections" ON public.family_connections;
CREATE POLICY "Users can create connections"
  ON public.family_connections FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Users can update their connections" ON public.family_connections;
CREATE POLICY "Users can update their connections"
  ON public.family_connections FOR UPDATE
  USING (auth.uid() = owner_id OR auth.uid() = member_id);

DROP POLICY IF EXISTS "Users can delete their connections" ON public.family_connections;
CREATE POLICY "Users can delete their connections"
  ON public.family_connections FOR DELETE
  USING (auth.uid() = owner_id OR auth.uid() = member_id);

-- Step 12: RLS policies for shared_permissions
-- ─────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "Users can view permissions they are part of" ON public.shared_permissions;
CREATE POLICY "Users can view permissions they are part of"
  ON public.shared_permissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.family_connections fc
      WHERE fc.id = connection_id
      AND (auth.uid() = fc.owner_id OR auth.uid() = fc.member_id)
    )
  );

DROP POLICY IF EXISTS "Users can manage their own shared permissions" ON public.shared_permissions;
CREATE POLICY "Users can manage their own shared permissions"
  ON public.shared_permissions FOR ALL
  USING (auth.uid() = grantor_id);

-- Step 13: Update profiles policies to allow looking up family members
-- ─────────────────────────────────────────────────────────────────────────
DROP POLICY IF EXISTS "own profiles" ON public.profiles;
DROP POLICY IF EXISTS "Profiles are readable by authenticated users" ON public.profiles;
CREATE POLICY "Profiles are readable by authenticated users"
  ON public.profiles FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Profiles can be updated by owner" ON public.profiles;
CREATE POLICY "Profiles can be updated by owner"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);
