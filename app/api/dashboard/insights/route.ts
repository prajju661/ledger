import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculateRoutineAnalytics, calculateActivityAnalytics } from '@/lib/ai/analyticsCalculator'
import { generateAIInsights } from '@/lib/ai/insightsService'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    // Parallel fetch of user data
    const [routinesRes, completionsRes, logsRes, goalsRes, profileRes] = await Promise.all([
      supabase.from('routines').select('*').eq('user_id', user.id).eq('is_active', true),
      supabase.from('routine_completions').select('*').eq('user_id', user.id),
      supabase.from('activity_logs').select('*').eq('user_id', user.id),
      supabase.from('goals').select('*').eq('user_id', user.id).eq('status', 'active'),
      supabase.from('profiles').select('user_type').eq('id', user.id).maybeSingle(),
    ])

    const routines = routinesRes.data || []
    const completions = completionsRes.data || []
    const logs = logsRes.data || []
    const goals = goalsRes.data || []
    const dbUserType = profileRes.data?.user_type
    const userType = dbUserType === 'student' ? 'child' : dbUserType === 'senior' ? 'elder' : (dbUserType ?? 'professional')

    // Empty states indicators
    const hasRoutines = routines.length > 0
    const hasLogs = logs.length > 0 || completions.length > 0

    if (!hasRoutines || !hasLogs) {
      return NextResponse.json({
        data: {
          hasRoutines,
          hasLogs,
          routineAnalytics: null,
          activityAnalytics: null,
          routineInsight: null,
          activityInsight: null,
          personalizedTip: null,
        },
        error: null,
      })
    }

    // 1. Calculate analytics locally on server
    const routineAnalytics = calculateRoutineAnalytics(routines, completions)
    const activityAnalytics = calculateActivityAnalytics(logs)

    // 2. Query Gemini for the short insight sentences in single call
    const recentLogs = logs.slice(0, 5) // pass recent ones for tip relevance
    const aiInsights = await generateAIInsights(
      userType,
      routineAnalytics,
      activityAnalytics,
      routines,
      goals,
      recentLogs
    )

    return NextResponse.json({
      data: {
        hasRoutines: true,
        hasLogs: true,
        routineAnalytics,
        activityAnalytics,
        routineInsight: aiInsights.routineInsight,
        activityInsight: aiInsights.activityInsight,
        personalizedTip: aiInsights.personalizedTip,
      },
      error: null,
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to fetch insights.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
