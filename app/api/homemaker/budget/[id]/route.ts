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
    const { title, category, amount, date, type } = body

    // Verify ownership
    const { data: checkTx, error: checkError } = await supabase
      .from('household_transactions')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkTx) {
      return NextResponse.json({ data: null, error: 'Transaction not found.' }, { status: 404 })
    }

    const updatePayload: Record<string, string | number | null | undefined> = {}
    if (title !== undefined) updatePayload.title = title.toString().trim()
    if (category !== undefined) updatePayload.category = category.toString().trim()
    if (amount !== undefined) {
      const numericAmount = parseFloat(amount)
      if (isNaN(numericAmount) || numericAmount < 0) {
        return NextResponse.json({ data: null, error: 'Invalid amount.' }, { status: 400 })
      }
      updatePayload.amount = numericAmount
    }
    if (date !== undefined) updatePayload.date = date.toString()
    if (type !== undefined) updatePayload.type = type.toString()
    updatePayload.updated_at = new Date().toISOString()

    const { data: updated, error } = await supabase
      .from('household_transactions')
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
    const { data: checkTx, error: checkError } = await supabase
      .from('household_transactions')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (checkError || !checkTx) {
      return NextResponse.json({ data: null, error: 'Transaction not found.' }, { status: 404 })
    }

    const { error } = await supabase
      .from('household_transactions')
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
