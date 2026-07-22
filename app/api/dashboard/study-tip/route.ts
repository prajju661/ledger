import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateText } from '@/lib/ai/gemini'
import { normalizeUserType } from '@/lib/ai/personalityConfig'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    // Fetch profile and active goals/routines
    const [profileRes, routinesRes, goalsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase.from('routines').select('title').eq('user_id', user.id).eq('is_active', true),
      supabase.from('goals').select('title').eq('user_id', user.id).eq('status', 'active'),
    ])

    const profile = profileRes.data
    const routines = routinesRes.data || []
    const goals = goalsRes.data || []

    const userName = profile?.name ?? 'there'
    const userType = normalizeUserType(profile?.user_type)

    if (userType !== 'child') {
      return NextResponse.json({ data: { tip: 'Keep learning and tracking your routines daily.' } })
    }

    const systemPrompt = `You are a supportive, friendly AI tutor for kids.
Generate exactly one helpful, highly encouraging study tip or habit advice in 1 sentence.
Make it contextual to their active routines or learning goals if possible.`

    const userMessage = `Student Name: ${userName}
Routines: ${routines.map(r => r.title).join(', ') || 'None'}
Learning Goals: ${goals.map(g => g.title).join(', ') || 'None'}`

    const tip = await generateText(systemPrompt, userMessage)

    return NextResponse.json({ data: { tip: tip.trim() }, error: null })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to generate study tip.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
