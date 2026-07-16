import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OnboardingClient } from '@/app/onboarding/OnboardingClient'

export const metadata = {
  title: 'Onboarding – LifeLedger AI',
}

export default async function OnboardingPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  // Fetch the user profile to check if user_type is already set
  const { data: profile } = await supabase
    .from('profiles')
    .select('name, user_type')
    .eq('id', user.id)
    .single()

  // Redirect to dashboard if user has already completed onboarding
  if (profile?.user_type) {
    redirect('/dashboard')
  }

  const userName = profile?.name ?? user.user_metadata?.full_name ?? user.email?.split('@')[0] ?? 'User'

  return <OnboardingClient userName={userName} />
}
