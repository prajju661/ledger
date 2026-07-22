-- ============================================================================
-- LifeLedger AI: Add Emergency & Medical Fields to profiles Table
-- Migration Script for Supabase
-- ============================================================================
-- 
-- OBJECTIVE: Add emergency contact and medical fields to the profiles table.
-- - Backward compatible (existing fields can be null)
-- - Supports: blood group, doctor info, emergency contacts, medical notes
--
-- INSTALLATION: Paste and run this script in the Supabase SQL Editor.
--
-- ============================================================================

-- Step 1: Add new columns to public.profiles
-- ─────────────────────────────────────────────────────────────────────────
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS blood_group TEXT,
ADD COLUMN IF NOT EXISTS doctor_name TEXT,
ADD COLUMN IF NOT EXISTS doctor_phone TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact_name TEXT,
ADD COLUMN IF NOT EXISTS emergency_contact_phone TEXT,
ADD COLUMN IF NOT EXISTS medical_notes TEXT;

-- Step 2: Add comments for documentation
-- ─────────────────────────────────────────────────────────────────────────
COMMENT ON COLUMN public.profiles.blood_group IS 'Medical blood group type (e.g. A+, O-, etc.)';
COMMENT ON COLUMN public.profiles.doctor_name IS 'Primary care physician or family doctor name';
COMMENT ON COLUMN public.profiles.doctor_phone IS 'Primary care physician or family doctor phone number';
COMMENT ON COLUMN public.profiles.emergency_contact_name IS 'Primary emergency contact person name';
COMMENT ON COLUMN public.profiles.emergency_contact_phone IS 'Primary emergency contact person phone number';
COMMENT ON COLUMN public.profiles.medical_notes IS 'Notes for allergies, chronic illnesses, or general medical comments';
