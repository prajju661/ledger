import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateText } from '@/lib/ai/gemini'
import { startOfMonth } from 'date-fns'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const monthStart = startOfMonth(new Date()).toISOString()

    // Fetch metrics in parallel
    const [shoppingRes, mealsRes, transactionsRes] = await Promise.all([
      supabase.from('shopping_lists').select('id').eq('user_id', user.id).eq('purchased', false),
      supabase.from('meal_plans').select('id').eq('user_id', user.id).eq('status', 'planned'),
      supabase.from('household_transactions').select('amount').eq('user_id', user.id).eq('type', 'expense').gte('date', monthStart.split('T')[0])
    ])

    const remainingShoppingItems = shoppingRes.data?.length || 0
    const plannedMeals = mealsRes.data?.length || 0
    const monthlySpending = (transactionsRes.data || []).reduce((acc, tx) => acc + Number(tx.amount), 0)

    // Call Gemini
    let tip = 'Plan meals for the next three days.'
    try {
      const systemPrompt = `You are a helpful home management assistant. Based on the user's counts, suggest exactly one short, punchy, and highly practical daily household tip (maximum 1 sentence, no quotes, no markdown). E.g. 'Plan meals for the next three days.' or 'Buy vegetables before the weekend.'`
      const userMessage = `Current status:
      - Shopping list items remaining: ${remainingShoppingItems}
      - Upcoming planned meals: ${plannedMeals}
      - Monthly home expenses logged: $${monthlySpending.toFixed(2)}`

      const response = await generateText(systemPrompt, userMessage)
      if (response && response.trim().length > 0) {
        tip = response.trim().replace(/^"(.*)"$/, '$1') // Strip outer quotes
      }
    } catch (err) {
      console.error('Failed to generate homemaker tip from Gemini:', err)
    }

    return NextResponse.json({
      data: { tip },
      error: null
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
