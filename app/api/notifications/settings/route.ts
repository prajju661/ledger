import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    // Try to select
    const { data: settings, error: selectError } = await supabase
      .from('notification_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (selectError) {
      throw selectError
    }

    if (settings) {
      return NextResponse.json({ data: settings, error: null })
    }

    // If it doesn't exist, insert a default row
    const defaultSettings = {
      user_id: user.id,
      routines_enabled: true,
      homework_enabled: true,
      goals_enabled: true,
      medications_enabled: true,
      meetings_enabled: true,
      shopping_enabled: true,
      meals_enabled: true,
      emergency_enabled: true,
    }

    const { data: newSettings, error: insertError } = await supabase
      .from('notification_settings')
      .insert(defaultSettings)
      .select('*')
      .single()

    if (insertError) {
      throw insertError
    }

    return NextResponse.json({ data: newSettings, error: null })
  } catch (err: unknown) {
    console.error('[Notification Settings GET Error]', err)
    return NextResponse.json({ data: null, error: 'Failed to fetch settings.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const body = await request.json() as Record<string, boolean>
    const updates = {
      routines_enabled: body.routines_enabled ?? true,
      homework_enabled: body.homework_enabled ?? true,
      goals_enabled: body.goals_enabled ?? true,
      medications_enabled: body.medications_enabled ?? true,
      meetings_enabled: body.meetings_enabled ?? true,
      shopping_enabled: body.shopping_enabled ?? true,
      meals_enabled: body.meals_enabled ?? true,
      emergency_enabled: body.emergency_enabled ?? true,
      updated_at: new Date().toISOString(),
    }

    const { data: updated, error: updateError } = await supabase
      .from('notification_settings')
      .upsert({ user_id: user.id, ...updates })
      .select('*')
      .single()

    if (updateError) {
      throw updateError
    }

    return NextResponse.json({ data: updated, error: null })
  } catch (err: unknown) {
    console.error('[Notification Settings POST Error]', err)
    return NextResponse.json({ data: null, error: 'Failed to save settings.' }, { status: 500 })
  }
}
