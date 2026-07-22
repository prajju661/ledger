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
    const { name, dosage, frequency, morning, afternoon, evening, night, reminder_time, start_date, end_date, notes, status } = body

    // Verify ownership
    const { data: checkMed, error: checkError } = await supabase
      .from('elder_medications')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkMed) {
      return NextResponse.json({ data: null, error: 'Medication not found.' }, { status: 404 })
    }

    const updatePayload: Record<string, string | boolean | null | undefined> = {}
    if (name !== undefined) updatePayload.name = name.toString().trim()
    if (dosage !== undefined) updatePayload.dosage = dosage.toString().trim()
    if (frequency !== undefined) updatePayload.frequency = frequency.toString().trim()
    if (morning !== undefined) updatePayload.morning = !!morning
    if (afternoon !== undefined) updatePayload.afternoon = !!afternoon
    if (evening !== undefined) updatePayload.evening = !!evening
    if (night !== undefined) updatePayload.night = !!night
    if (reminder_time !== undefined) updatePayload.reminder_time = reminder_time.toString()
    if (start_date !== undefined) updatePayload.start_date = start_date.toString()
    if (end_date !== undefined) updatePayload.end_date = end_date ? end_date.toString() : null
    if (notes !== undefined) updatePayload.notes = notes?.toString().trim() || null
    if (status !== undefined) updatePayload.status = status.toString()
    updatePayload.updated_at = new Date().toISOString()

    const { data: updated, error } = await supabase
      .from('elder_medications')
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
    const { data: checkMed, error: checkError } = await supabase
      .from('elder_medications')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkMed) {
      return NextResponse.json({ data: null, error: 'Medication not found.' }, { status: 404 })
    }

    const { error } = await supabase
      .from('elder_medications')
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
