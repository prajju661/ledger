import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { data: transactions, error } = await supabase
      .from('household_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: transactions, error: null })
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
    const { title, category, amount, date, type } = body

    if (!title || !category || amount === undefined || !date || !type) {
      return NextResponse.json({ data: null, error: 'Missing required fields.' }, { status: 400 })
    }

    const numericAmount = parseFloat(amount)
    if (isNaN(numericAmount) || numericAmount < 0) {
      return NextResponse.json({ data: null, error: 'Invalid amount.' }, { status: 400 })
    }

    const { data: newTransaction, error } = await supabase
      .from('household_transactions')
      .insert({
        user_id: user.id,
        title: title.toString().trim(),
        category: category.toString().trim(),
        amount: numericAmount,
        date: date.toString(),
        type: type.toString()
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ data: null, error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: newTransaction, error: null }, { status: 201 })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
