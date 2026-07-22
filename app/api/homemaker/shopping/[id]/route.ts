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
    const { name, category, quantity, notes, purchased } = body

    // Verify ownership
    const { data: checkItem, error: checkError } = await supabase
      .from('shopping_lists')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkItem) {
      return NextResponse.json({ data: null, error: 'Shopping item not found.' }, { status: 404 })
    }

    const updatePayload: Record<string, string | boolean | null | undefined> = {}
    if (name !== undefined) updatePayload.name = name.toString().trim()
    if (category !== undefined) updatePayload.category = category.toString().trim()
    if (quantity !== undefined) updatePayload.quantity = quantity.toString().trim()
    if (notes !== undefined) updatePayload.notes = notes?.toString().trim() || null
    if (purchased !== undefined) updatePayload.purchased = !!purchased
    updatePayload.updated_at = new Date().toISOString()

    const { data: updated, error } = await supabase
      .from('shopping_lists')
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
    const { data: checkItem, error: checkError } = await supabase
      .from('shopping_lists')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkItem) {
      return NextResponse.json({ data: null, error: 'Shopping item not found.' }, { status: 404 })
    }

    const { error } = await supabase
      .from('shopping_lists')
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
