import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { data: metrics, error } = await supabase
      .from('health_metrics')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .order('time', { ascending: false })

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: metrics, error: null })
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
    const { metric_type, value, date, time, notes } = body

    if (!metric_type || value === undefined || !date || !time) {
      return NextResponse.json({ data: null, error: 'Missing required fields.' }, { status: 400 })
    }

    const { data: newMetric, error } = await supabase
      .from('health_metrics')
      .insert({
        user_id: user.id,
        metric_type: metric_type.toString(),
        value: value.toString().trim(),
        date: date.toString(),
        time: time.toString(),
        notes: notes?.toString().trim() || null
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: newMetric, error: null }, { status: 201 })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
