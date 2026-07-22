import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { id } = await context.params
    const body = await request.json()
    const { metric_type, value, date, time, notes } = body

    // Verify ownership
    const { data: checkMetric, error: checkError } = await supabase
      .from('health_metrics')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkMetric) {
      return NextResponse.json({ data: null, error: 'Health record not found.' }, { status: 404 })
    }

    const updatePayload: Record<string, string | null | undefined> = {}
    if (metric_type !== undefined) updatePayload.metric_type = metric_type.toString()
    if (value !== undefined) updatePayload.value = value.toString().trim()
    if (date !== undefined) updatePayload.date = date.toString()
    if (time !== undefined) updatePayload.time = time.toString()
    if (notes !== undefined) updatePayload.notes = notes?.toString().trim() || null
    updatePayload.updated_at = new Date().toISOString()

    const { data: updated, error } = await supabase
      .from('health_metrics')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: updated, error: null })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { id } = await context.params

    // Verify ownership
    const { data: checkMetric, error: checkError } = await supabase
      .from('health_metrics')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkMetric) {
      return NextResponse.json({ data: null, error: 'Health record not found.' }, { status: 404 })
    }

    const { error } = await supabase
      .from('health_metrics')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: { id, success: true }, error: null })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
