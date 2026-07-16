import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateText } from '@/lib/ai/gemini'
import { format, formatDistanceToNow, parseISO } from 'date-fns'

// GET /api/profile — fetch the current user's profile or generate AI summary
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const isSummaryRequest = searchParams.get('summary') === 'true'

    if (isSummaryRequest) {
      // 1. Fetch profile to get name and user_type
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('name, user_type')
        .eq('id', user.id)
        .single()

      if (profileErr || !profile) {
        return NextResponse.json({ data: null, error: 'Profile not found.' }, { status: 404 })
      }

      const userName = profile.name
      const dbUserType = profile.user_type
      const userType = dbUserType === 'student' ? 'child' : dbUserType === 'senior' ? 'elder' : dbUserType

      // 2. Fetch routines due today (is_active = true, next_due <= today)
      const todayStr = format(new Date(), 'yyyy-MM-dd')
      const { data: routines } = await supabase
        .from('routines')
        .select('title')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .lte('next_due', todayStr)

      const pendingRoutinesCount = routines?.length ?? 0

      // 3. Fetch total items count
      const { count: itemsCount } = await supabase
        .from('items')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)

      // 4. Fetch recent logs (last 5 logs)
      const { data: logs } = await supabase
        .from('activity_logs')
        .select('title, completed_at')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(5)

      const recentLogsSummary = logs && logs.length > 0 
        ? logs.map(l => `${l.title} (${formatDistanceToNow(parseISO(l.completed_at), { addSuffix: true })})`).join(', ')
        : 'None'

      // 5. Construct Prompts
      const systemPrompt = `You are a helpful personal assistant AI for LifeLedger AI.
Your task is to generate a personalized daily summary for a user based on their role and current data.
Keep the summary short, warm, and motivating. It MUST be exactly 2 to 4 sentences.
Do NOT output any prefix, headers, bullet points, or metadata—output ONLY the plain text summary sentences.
Adapt your style and tone based on the user's role:
- 'child': Friendly, fun, and encouraging. Highlight school/play routines and tasks.
- 'professional': Professional, motivating, and focused. Highlight work habits and schedules.
- 'homemaker': Supportive, organized, and warm. Focus on household tasks, shopping lists, and routines.
- 'elder': Warm, calm, gentle, and caring. Focus on wellness, medicines, and daily walks.`

      const userMessage = `User Name: ${userName}
Role: ${userType || 'professional'}
Current Date: ${format(new Date(), 'EEEE, MMMM d, yyyy')}
Current Time: ${format(new Date(), 'h:mm a')}
Routines Due Today: ${pendingRoutinesCount} routines pending.
Total Items Cataloged: ${itemsCount || 0} items.
Recent Activity Logs: ${recentLogsSummary}`

      // 6. Generate Summary using Gemini
      const summaryText = await generateText(systemPrompt, userMessage)

      return NextResponse.json({ data: { summary: summaryText.trim() }, error: null })
    }

    // Default: GET profile logic
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    // Map database roles to UI roles for consistency
    if (profile) {
      if (profile.user_type === 'student') {
        profile.user_type = 'child'
      } else if (profile.user_type === 'senior') {
        profile.user_type = 'elder'
      }
    }

    return NextResponse.json({ data: { profile }, error: null })
  } catch {
    return NextResponse.json({ data: null, error: 'Internal server error.' }, { status: 500 })
  }
}

// PUT /api/profile — update name and/or avatar_url
export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const body: unknown = await request.json()

    if (typeof body !== 'object' || body === null) {
      return NextResponse.json({ data: null, error: 'Invalid request body.' }, { status: 400 })
    }

    const updates = body as { name?: string; avatar_url?: string | null; user_type?: string | null }

    // Validate name if provided
    if (updates.name !== undefined) {
      if (typeof updates.name !== 'string' || updates.name.trim().length === 0) {
        return NextResponse.json({ data: null, error: 'Name cannot be empty.' }, { status: 400 })
      }
      if (updates.name.trim().length > 100) {
        return NextResponse.json({ data: null, error: 'Name too long (max 100 chars).' }, { status: 400 })
      }
    }

    // Validate user_type if provided
    if (updates.user_type !== undefined && updates.user_type !== null) {
      if (!['child', 'professional', 'homemaker', 'elder'].includes(updates.user_type)) {
        return NextResponse.json({ data: null, error: 'Invalid user role selected.' }, { status: 400 })
      }
    }

    const updatePayload: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (updates.name !== undefined) updatePayload.name = updates.name.trim()
    if ('avatar_url' in updates) updatePayload.avatar_url = updates.avatar_url
    if (updates.user_type !== undefined) {
      // Map child -> student, elder -> senior for database compatibility
      let dbUserType: string | null = null
      if (updates.user_type === 'child') {
        dbUserType = 'student'
      } else if (updates.user_type === 'elder') {
        dbUserType = 'senior'
      } else {
        dbUserType = updates.user_type
      }
      updatePayload.user_type = dbUserType
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .update(updatePayload)
      .eq('id', user.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    // Map database roles to UI roles before returning
    if (profile) {
      if (profile.user_type === 'student') {
        profile.user_type = 'child'
      } else if (profile.user_type === 'senior') {
        profile.user_type = 'elder'
      }
    }

    return NextResponse.json({ data: { profile }, error: null })
  } catch {
    return NextResponse.json({ data: null, error: 'Internal server error.' }, { status: 500 })
  }
}
