import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const localDate = searchParams.get('localDate') // e.g. "2026-07-22"

    if (!localDate) {
      return NextResponse.json({ data: null, error: 'localDate is required.' }, { status: 400 })
    }

    // Load user notification toggles
    const { data: settings } = await supabase
      .from('notification_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    // Default toggles if settings row doesn't exist yet
    const config = settings || {
      routines_enabled: true,
      homework_enabled: true,
      goals_enabled: true,
      medications_enabled: true,
      meetings_enabled: true,
      shopping_enabled: true,
      meals_enabled: true,
      emergency_enabled: true,
    }

    const payload: Record<string, unknown[]> = {
      routines: [],
      medications: [],
      meetings: [],
      homework: [],
      shopping: [],
      meals: [],
    }

    // 1. Routines
    if (config.routines_enabled) {
      const { data: routines } = await supabase
        .from('routines')
        .select('id, title, reminder_time, frequency, next_due')
        .eq('user_id', user.id)
        .eq('is_active', true)
      payload.routines = routines || []
    }

    // 2. Medications
    if (config.medications_enabled) {
      const { data: meds } = await supabase
        .from('elder_medications')
        .select('id, name, reminder_time, dosage, frequency')
        .eq('user_id', user.id)
        .eq('status', 'active')
      payload.medications = meds || []
    }

    // 3. Meetings
    if (config.meetings_enabled) {
      const { data: meetings } = await supabase
        .from('professional_meetings')
        .select('id, title, date, time, location')
        .eq('user_id', user.id)
        .eq('date', localDate)
        .eq('status', 'upcoming')
      payload.meetings = meetings || []
    }

    // 4. Homework
    if (config.homework_enabled) {
      const { data: homework } = await supabase
        .from('child_homework')
        .select('id, title, subject, due_date, priority')
        .eq('user_id', user.id)
        .eq('due_date', localDate)
        .eq('status', 'pending')
      payload.homework = homework || []
    }

    // 5. Shopping Items
    if (config.shopping_enabled) {
      const { data: shopping } = await supabase
        .from('shopping_lists')
        .select('id, name, category, quantity')
        .eq('user_id', user.id)
        .eq('purchased', false)
      payload.shopping = shopping || []
    }

    // 6. Meals
    if (config.meals_enabled) {
      const { data: meals } = await supabase
        .from('meal_plans')
        .select('id, title, day, meal_type')
        .eq('user_id', user.id)
        .eq('status', 'planned')
      payload.meals = meals || []
    }

    return NextResponse.json({
      data: {
        settings: config,
        reminders: payload,
      },
      error: null,
    })
  } catch (err: unknown) {
    console.error('[Notification Checker Error]', err)
    return NextResponse.json({ data: null, error: 'Failed to fetch due notifications.' }, { status: 500 })
  }
}
