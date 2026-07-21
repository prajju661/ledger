import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateText } from '@/lib/ai/gemini'
import { buildUnifiedSystemPrompt, normalizeUserType } from '@/lib/ai/personalityConfig'
import { buildAIContext } from '@/lib/ai/contextBuilder'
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
      // 1. Fetch profile name and user type
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('name, user_type')
        .eq('id', user.id)
        .maybeSingle()

      if (profileErr || !profile) {
        return NextResponse.json({ data: null, error: 'Profile not found.' }, { status: 404 })
      }

      const userName = profile.name
      const userType = normalizeUserType(profile.user_type)

      // 2. Fetch unified AI context
      const contextStr = await buildAIContext(user.id)

      // 3. Build unified system prompt in summary mode
      const systemPrompt = buildUnifiedSystemPrompt(userName, userType, contextStr, 'summary')

      // 4. Generate daily summary text
      const summaryText = await generateText(systemPrompt, `Generate the summary for ${userName}.`)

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

    const updates = body as {
      name?: string
      avatar_url?: string | null
      user_type?: string | null
      blood_group?: string | null
      doctor_name?: string | null
      doctor_phone?: string | null
      emergency_contact_name?: string | null
      emergency_contact_phone?: string | null
      medical_notes?: string | null
    }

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
    if ('blood_group' in updates) updatePayload.blood_group = updates.blood_group
    if ('doctor_name' in updates) updatePayload.doctor_name = updates.doctor_name
    if ('doctor_phone' in updates) updatePayload.doctor_phone = updates.doctor_phone
    if ('emergency_contact_name' in updates) updatePayload.emergency_contact_name = updates.emergency_contact_name
    if ('emergency_contact_phone' in updates) updatePayload.emergency_contact_phone = updates.emergency_contact_phone
    if ('medical_notes' in updates) updatePayload.medical_notes = updates.medical_notes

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
