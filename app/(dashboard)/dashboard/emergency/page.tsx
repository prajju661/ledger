import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { format } from 'date-fns'
import { EmergencyPage } from '@/components/emergency/EmergencyPage'
import type { Routine } from '@/types'

export const metadata = {
  title: '🚨 Emergency Mode – LifeLedger AI',
}

export default async function EmergencyPageServer() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch full profile details
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/dashboard')

  // Map db roles
  const dbUserType = profile.user_type
  const userType = dbUserType === 'student' ? 'child' : dbUserType === 'senior' ? 'elder' : dbUserType

  // Enforce access control — only Elder users can access Emergency Mode!
  if (userType !== 'elder') {
    redirect('/dashboard')
  }

  // Fetch today's medicines
  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const { data: meds } = await supabase
    .from('routines')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .lte('next_due', todayStr)
    .or('title.ilike.%medicine%,title.ilike.%pill%,title.ilike.%dose%,title.ilike.%med%')

  const todayMedicines = (meds || []) as Routine[]

  // Map db roles in returned object
  const profileData = {
    ...profile,
    user_type: userType
  }

  return (
    <EmergencyPage
      profile={profileData}
      todayMedicines={todayMedicines}
    />
  )
}
