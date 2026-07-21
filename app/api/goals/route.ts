import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateGoalPlan } from '@/lib/ai/goalPlanner'
import { buildAIContext } from '@/lib/ai/contextBuilder'
import type { Goal, UserType } from '@/types'

// ─── POST /api/goals — create a new goal or generate plan ─────────────────────

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const isPlanRequest = searchParams.get('plan') === 'true'

    if (isPlanRequest) {
      const body = await request.json() as { goalText?: string; category?: string }
      const goalText = body.goalText?.toString().trim()
      const category = body.category?.toString().trim() || ''

      if (!goalText) {
        return NextResponse.json({ data: null, error: 'Goal description is required.' }, { status: 400 })
      }

      // Fetch profile to get user_type automatically
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', user.id)
        .maybeSingle()
      
      const dbUserType = profile?.user_type
      const userType = (dbUserType === 'student' ? 'child' : dbUserType === 'senior' ? 'elder' : (dbUserType ?? 'professional')) as UserType

      const contextStr = await buildAIContext(user.id)
      const plan = await generateGoalPlan(goalText, category, userType, contextStr)
      return NextResponse.json({ data: { plan }, error: null })
    }

    const body = await request.json() as { title?: string; description?: string }
    const title = body.title?.toString().trim()
    if (!title) {
      return NextResponse.json({ data: null, error: 'Title is required.' }, { status: 400 })
    }

    const { data: goal, error } = await supabase
      .from('goals')
      .insert({
        user_id:     user.id,
        title,
        description: body.description?.toString().trim() || null,
        status:      'active',
      })
      .select()
      .single<Goal>()

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: { goal }, error: null }, { status: 201 })
  } catch {
    return NextResponse.json({ data: null, error: 'Internal server error.' }, { status: 500 })
  }
}

// ─── GET /api/goals — fetch user's goals ─────────────────────────────────────

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { data: goals, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: { goals: goals ?? [] }, error: null })
  } catch {
    return NextResponse.json({ data: null, error: 'Internal server error.' }, { status: 500 })
  }
}
