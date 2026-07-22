import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { data: meetings, error } = await supabase
      .from('professional_meetings')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: true })
      .order('time', { ascending: true })

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: meetings, error: null })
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
    const { title, date, time, location, notes } = body

    if (!title || !date || !time) {
      return NextResponse.json({ data: null, error: 'Missing required fields.' }, { status: 400 })
    }

    const { data: newMeeting, error } = await supabase
      .from('professional_meetings')
      .insert({
        user_id: user.id,
        title: title.toString().trim(),
        date: date.toString(),
        time: time.toString(),
        location: location?.toString().trim() || null,
        notes: notes?.toString().trim() || null,
        status: 'upcoming'
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: newMeeting, error: null }, { status: 201 })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
