import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/**
 * Handles the OAuth callback (Google) and magic link redirects.
 * Exchanges the code for a session and redirects the user.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      // 1. Fetch current logged-in user
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // 2. Fetch user profile
        let { data: profile } = await supabase
          .from('profiles')
          .select('user_type')
          .eq('id', user.id)
          .maybeSingle()

        // 3. Fallback: If profile trigger failed or is delayed, perform self-healing insert
        if (!profile) {
          const { data: newProfile } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            })
            .select('user_type')
            .maybeSingle()
          profile = newProfile
        }

        // 4. Redirect to onboarding if user has not completed it yet
        if (!profile || !profile.user_type) {
          return NextResponse.redirect(`${origin}/onboarding`)
        }
      }

      // Ensure we only redirect to relative paths to prevent open redirect
      const safeNext = next.startsWith('/') ? next : '/dashboard'
      return NextResponse.redirect(`${origin}${safeNext}`)
    }
  }

  // Redirect to login with error on failure
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
