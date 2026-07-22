import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardShell } from './DashboardShell'
import { NotificationProvider } from '@/components/providers/NotificationProvider'

/**
 * Server component — fetches the authenticated user and passes profile
 * data to the client-side shell (Sidebar + TopBar).
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect('/login')
  }

  // Fetch the user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, name, avatar_url, user_type, created_at, updated_at')
    .eq('id', user.id)
    .single()

  // Redirect to onboarding if the user has not selected their role yet
  if (!profile || !profile.user_type) {
    redirect('/onboarding')
  }

  // Map database roles to UI roles in the resolved profile
  const resolvedProfile = {
    id: profile.id,
    name: profile.name,
    avatar_url: profile.avatar_url,
    user_type: (profile.user_type === 'student'
      ? 'child'
      : profile.user_type === 'senior'
      ? 'elder'
      : profile.user_type) as 'child' | 'professional' | 'homemaker' | 'elder',
    created_at: profile.created_at,
    updated_at: profile.updated_at,
  }

  return (
    <NotificationProvider>
      <DashboardShell user={resolvedProfile}>{children}</DashboardShell>
    </NotificationProvider>
  )
}
