-- ============================================================================
-- LifeLedger AI: Add user_type Support
-- Migration Script for Supabase
-- ============================================================================
-- 
-- OBJECTIVE: Add user_type column to profiles table for role-based features
-- - Backward compatible (existing profiles default to 'professional')
-- - Supports four user types: child, professional, homemaker, elder
-- - No authentication changes
-- - No UI changes
-- - No data loss
--
-- INSTALLATION: Run this script in Supabase SQL Editor
-- TIME: ~5 seconds
--
-- ============================================================================

-- Step 1: Add user_type column to profiles table
-- ─────────────────────────────────────────────────────────────────────────
-- This adds a new user_type column with a default value for backward compatibility
ALTER TABLE public.profiles
ADD COLUMN user_type TEXT NOT NULL DEFAULT 'professional'
CHECK (user_type IN ('child', 'professional', 'homemaker', 'elder'));

-- Step 2: Create index for efficient filtering by user_type
-- ─────────────────────────────────────────────────────────────────────────
-- This index improves query performance when filtering profiles by role
CREATE INDEX profiles_user_type_idx ON public.profiles(user_type);

-- Step 3: Add database documentation
-- ─────────────────────────────────────────────────────────────────────────
-- This helps developers understand the purpose of the column
COMMENT ON COLUMN public.profiles.user_type IS 
  'User role type for role-based features. Allowed values: child, professional, homemaker, elder. Default: professional';

-- ============================================================================
-- VERIFICATION: Run this query to verify the migration
-- ============================================================================
-- SELECT id, name, user_type, created_at FROM public.profiles LIMIT 5;

-- ============================================================================
-- ROLLBACK: Run this to revert (if needed)
-- ============================================================================
-- DROP INDEX IF EXISTS public.profiles_user_type_idx;
-- ALTER TABLE public.profiles DROP COLUMN user_type;
