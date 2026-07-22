import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { data: meds, error } = await supabase
      .from('elder_medications')
      .select('*')
      .eq('user_id', user.id)
      .order('reminder_time', { ascending: true })

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: meds, error: null })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const body = await request.json()
    const { name, dosage, frequency, morning, afternoon, evening, night, reminder_time, start_date, end_date, notes } = body

    if (!name || !dosage || !frequency || !reminder_time || !start_date) {
      return NextResponse.json({ data: null, error: 'Missing required fields.' }, { status: 400 })
    }

    const { data: newMed, error } = await supabase
      .from('elder_medications')
      .insert({
        user_id: user.id,
        name: name.toString().trim(),
        dosage: dosage.toString().trim(),
        frequency: frequency.toString().trim(),
        morning: !!morning,
        afternoon: !!afternoon,
        evening: !!evening,
        night: !!night,
        reminder_time: reminder_time.toString(),
        start_date: start_date.toString(),
        end_date: end_date ? end_date.toString() : null,
        notes: notes?.toString().trim() || null,
        status: 'active'
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: newMed, error: null }, { status: 201 })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
