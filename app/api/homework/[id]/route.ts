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
    const { subject, title, description, due_date, priority, status } = body

    // Verify ownership
    const { data: checkHomework, error: checkError } = await supabase
      .from('child_homework')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkHomework) {
      return NextResponse.json({ data: null, error: 'Homework not found.' }, { status: 404 })
    }

    const updatePayload: Record<string, string | null | undefined> = {}
    if (subject !== undefined) updatePayload.subject = subject.toString().trim()
    if (title !== undefined) updatePayload.title = title.toString().trim()
    if (description !== undefined) updatePayload.description = description?.toString().trim() || null
    if (due_date !== undefined) updatePayload.due_date = due_date.toString()
    if (priority !== undefined) updatePayload.priority = priority.toString()
    if (status !== undefined) updatePayload.status = status.toString()
    updatePayload.updated_at = new Date().toISOString()

    const { data: updated, error } = await supabase
      .from('child_homework')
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
    const { data: checkHomework, error: checkError } = await supabase
      .from('child_homework')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkHomework) {
      return NextResponse.json({ data: null, error: 'Homework not found.' }, { status: 404 })
    }

    const { error } = await supabase
      .from('child_homework')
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
