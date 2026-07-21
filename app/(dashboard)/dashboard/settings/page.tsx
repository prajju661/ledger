import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageTransition } from '@/components/layout/PageTransition'
import { SettingsPageClient } from '@/components/settings/SettingsPageClient'
import type { Profile, UserType } from '@/types'
import type { ProfileStats } from '@/app/api/profile/stats/route'

export const metadata = {
  title: 'Settings – LifeLedger AI',
}

export default async function SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Fetch profile only
  const profileRes = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Build stats directly from Supabase
  const [
    itemsRes,
    routinesRes,
    logsRes,
    aiMessagesRes,
    sessionData,
  ] = await Promise.all([
    supabase
      .from('items')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),

    supabase
      .from('routines')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),

    supabase
      .from('activity_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id),

    supabase
      .from('chats')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('role', 'user'),

    supabase
      .from('chats')
      .select('session_id')
      .eq('user_id', user.id)
      .eq('role', 'user'),
  ])

  const chatSessionsCount = sessionData.data
    ? new Set(
        sessionData.data.map(
          (row: { session_id: string }) => row.session_id
        )
      ).size
    : 0

  const rawProfile = profileRes.data
  const profile: Profile = rawProfile
    ? {
        ...rawProfile,
        user_type: (rawProfile.user_type === 'student'
          ? 'child'
          : rawProfile.user_type === 'senior'
          ? 'elder'
          : rawProfile.user_type) as UserType,
      }
    : {
        id: user.id,
        name: user.email?.split('@')[0] ?? 'User',
        avatar_url: null,
        created_at: user.created_at,
        updated_at: user.created_at,
      }

  const createdAt = new Date(profile.created_at)

  const accountAgeDays = Math.max(
    Math.floor(
      (Date.now() - createdAt.getTime()) /
        (1000 * 60 * 60 * 24)
    ),
    1
  )

  const stats: ProfileStats = {
    itemsCount: itemsRes.count ?? 0,
    routinesCount: routinesRes.count ?? 0,
    logsCount: logsRes.count ?? 0,
    chatSessionsCount,
    aiMessagesCount: aiMessagesRes.count ?? 0,
    accountAgeDays,
  }

  return (
    <PageTransition>
      <SettingsPageClient
        profile={profile}
        userEmail={user.email ?? ''}
        stats={stats}
      />
    </PageTransition>
  )
}