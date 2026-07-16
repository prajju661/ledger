import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateText } from '@/lib/ai/gemini'
import { format, subDays } from 'date-fns'

interface Classification {
  target: 'items' | 'routines' | 'goals' | 'activity_logs' | 'all'
  keywords: string
  isMedicine: boolean
  isShopping: boolean
  isToday: boolean
  isYesterday: boolean
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const queryStr = searchParams.get('q')?.trim()

    if (!queryStr) {
      return NextResponse.json({ data: { results: [] }, error: null })
    }

    // 1. Classification using Gemini
    const systemInstruction = `You are the intent classifier and keyword extractor for LifeLedger AI.
Analyze the user's natural language search query and classify it.

You MUST respond with ONLY valid JSON (no markdown blocks, no extra text) in this exact shape:
{
  "target": "items" | "routines" | "goals" | "activity_logs" | "all",
  "keywords": "extracted search keywords",
  "isMedicine": boolean,
  "isShopping": boolean,
  "isToday": boolean,
  "isYesterday": boolean
}

Classification Guide:
- If query refers to locating items, keys, objects, locations (e.g. "where is...", "find my..."): target="items"
- If query refers to routines, habits, medication schedules, repeating tasks (e.g. "what routines...", "do I have...", "medicines"): target="routines"
- If query refers to goals, milestones, plans (e.g. "my goals", "what did I set"): target="goals"
- If query refers to logs, past actions, yesterday's records (e.g. "what did I do...", "past logs"): target="activity_logs"
- If it is broad or generic: target="all"
- Set isMedicine=true if it refers to pill, capsule, dosage, medicine, health.
- Set isShopping=true if it refers to grocery, food items, market, shopping list.
- Set isToday=true if user specifies today, current day.
- Set isYesterday=true if user specifies yesterday, last day.
`

    const aiRes = await generateText(systemInstruction, `Query: ${queryStr}`)
    const cleaned = aiRes.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()

    let classification: Classification

    try {
      classification = JSON.parse(cleaned)
    } catch {
      // Fallback classification if JSON parse fails
      classification = {
        target: 'all',
        keywords: queryStr,
        isMedicine: queryStr.toLowerCase().includes('medicine') || queryStr.toLowerCase().includes('pill'),
        isShopping: queryStr.toLowerCase().includes('grocery') || queryStr.toLowerCase().includes('shopping'),
        isToday: queryStr.toLowerCase().includes('today'),
        isYesterday: queryStr.toLowerCase().includes('yesterday')
      }
    }

    const { target, keywords, isMedicine, isShopping, isToday, isYesterday } = classification
    const results: Array<{
      id: string
      type: 'item' | 'routine' | 'goal' | 'log'
      title: string
      subtitle?: string
      description?: string | null
      date?: string
      accent: 'amber' | 'cyan' | 'indigo' | 'emerald'
    }> = []

    // 2. Query Items
    if (target === 'items' || target === 'all') {
      let q = supabase.from('items').select('*').eq('user_id', user.id)
      if (keywords) {
        q = q.or(`name.ilike.%${keywords}%,location.ilike.%${keywords}%,notes.ilike.%${keywords}%`)
      }
      if (isShopping) {
        q = q.or('category.ilike.%shopping%,category.ilike.%grocery%,name.ilike.%grocery%')
      }
      const { data: items } = await q.limit(10)
      for (const item of items ?? []) {
        results.push({
          id: item.id,
          type: 'item',
          title: item.name,
          subtitle: `Location: ${item.location}`,
          description: item.notes,
          accent: 'amber',
        })
      }
    }

    // 3. Query Routines
    if (target === 'routines' || target === 'all') {
      let q = supabase.from('routines').select('*').eq('user_id', user.id).eq('is_active', true)
      if (keywords) {
        q = q.or(`title.ilike.%${keywords}%,notes.ilike.%${keywords}%`)
      }
      if (isToday) {
        const todayStr = format(new Date(), 'yyyy-MM-dd')
        q = q.eq('next_due', todayStr)
      }
      if (isMedicine) {
        q = q.or('title.ilike.%medicine%,title.ilike.%pill%,title.ilike.%dose%,title.ilike.%med%')
      }
      const { data: routines } = await q.limit(10)
      for (const routine of routines ?? []) {
        results.push({
          id: routine.id,
          type: 'routine',
          title: routine.title,
          subtitle: `Frequency: ${routine.frequency}`,
          description: routine.notes,
          accent: 'cyan',
        })
      }
    }

    // 4. Query Goals
    if (target === 'goals' || target === 'all') {
      let q = supabase.from('goals').select('*').eq('user_id', user.id)
      if (keywords) {
        q = q.or(`title.ilike.%${keywords}%,description.ilike.%${keywords}%`)
      }
      const { data: goals } = await q.limit(10)
      for (const goal of goals ?? []) {
        results.push({
          id: goal.id,
          type: 'goal',
          title: goal.title,
          subtitle: `Status: ${goal.status}`,
          description: goal.description,
          accent: 'indigo',
        })
      }
    }

    // 5. Query Activity Logs
    if (target === 'activity_logs' || target === 'all') {
      let q = supabase.from('activity_logs').select('*').eq('user_id', user.id)
      if (keywords) {
        q = q.or(`title.ilike.%${keywords}%,notes.ilike.%${keywords}%`)
      }
      if (isYesterday) {
        const yesterdayStart = format(subDays(new Date(), 1), "yyyy-MM-dd'T'00:00:00")
        const yesterdayEnd = format(subDays(new Date(), 1), "yyyy-MM-dd'T'23:59:59")
        q = q.gte('completed_at', yesterdayStart).lte('completed_at', yesterdayEnd)
      }
      const { data: logs } = await q.order('completed_at', { ascending: false }).limit(10)
      for (const log of logs ?? []) {
        results.push({
          id: log.id,
          type: 'log',
          title: log.title,
          subtitle: `Activity Log · ${log.category}`,
          description: log.notes,
          date: log.completed_at,
          accent: 'emerald',
        })
      }
    }

    return NextResponse.json({ data: { results }, error: null })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: msg }, { status: 500 })
  }
}
