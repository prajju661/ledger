import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateText } from '@/lib/ai/gemini'
import { format, parseISO, subDays, startOfDay } from 'date-fns'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ data: null, error: 'Unauthorized.' }, { status: 401 })
    }

    // Fetch professional tasks, logs, routine completions, and routines
    const [tasksRes, logsRes, completionsRes] = await Promise.all([
      supabase.from('professional_tasks').select('*').eq('user_id', user.id),
      supabase.from('activity_logs').select('*').eq('user_id', user.id),
      supabase.from('routine_completions').select('*').eq('user_id', user.id),
    ])

    const tasks = tasksRes.data || []
    const logs = logsRes.data || []
    const completions = completionsRes.data || []

    // 1. Calculations
    const now = new Date()
    const startOfToday = startOfDay(now)
    const sevenDaysAgo = subDays(now, 7)
    const thirtyDaysAgo = subDays(now, 30)

    // Helper to format ISO dates to YYYY-MM-DD in local time
    const getLocalDateString = (dateInput: string | Date) => {
      const d = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput
      return format(d, 'yyyy-MM-dd')
    }

    const todayStr = getLocalDateString(now)

    // Completed today
    const tasksCompletedToday = tasks.filter(
      t => t.status === 'completed' && t.updated_at && getLocalDateString(t.updated_at) === todayStr
    ).length
    const logsCompletedToday = logs.filter(
      l => l.completed_at && getLocalDateString(l.completed_at) === todayStr
    ).length
    const routinesCompletedToday = completions.filter(
      c => c.action === 'completed' && c.completed_at && getLocalDateString(c.completed_at) === todayStr
    ).length

    const todayCompleted = tasksCompletedToday + logsCompletedToday + routinesCompletedToday

    // Completed this week
    const tasksCompletedThisWeek = tasks.filter(
      t => t.status === 'completed' && t.updated_at && new Date(t.updated_at) >= sevenDaysAgo
    ).length
    const logsCompletedThisWeek = logs.filter(
      l => l.completed_at && new Date(l.completed_at) >= sevenDaysAgo
    ).length
    const routinesCompletedThisWeek = completions.filter(
      c => c.action === 'completed' && c.completed_at && new Date(c.completed_at) >= sevenDaysAgo
    ).length

    const weekCompleted = tasksCompletedThisWeek + logsCompletedThisWeek + routinesCompletedThisWeek

    // Completion Rate (Professional Tasks)
    const totalTasks = tasks.length
    const completedTasks = tasks.filter(t => t.status === 'completed').length
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100

    // Average Daily Completion
    const averageDaily = parseFloat((weekCompleted / 7).toFixed(1))

    // Gather all unique completion dates for streak and pattern analysis
    const completionDates = new Set<string>()

    tasks.forEach(t => {
      if (t.status === 'completed' && t.updated_at) {
        completionDates.add(getLocalDateString(t.updated_at))
      }
    })
    logs.forEach(l => {
      if (l.completed_at) {
        completionDates.add(getLocalDateString(l.completed_at))
      }
    })
    completions.forEach(c => {
      if (c.action === 'completed' && c.completed_at) {
        completionDates.add(getLocalDateString(c.completed_at))
      }
    })

    // Calculate current streak
    let currentStreak = 0
    let checkDate = now
    while (true) {
      const dateStr = getLocalDateString(checkDate)
      if (completionDates.has(dateStr)) {
        currentStreak++
        checkDate = subDays(checkDate, 1)
      } else {
        // If today has no completions, it doesn't break the streak yet (check yesterday)
        if (checkDate === now) {
          checkDate = subDays(checkDate, 1)
          const yesterdayStr = getLocalDateString(checkDate)
          if (completionDates.has(yesterdayStr)) {
            // Streak is alive from yesterday
            continue
          }
        }
        break
      }
    }

    // Most productive day in the last 30 days
    const dayCounts: Record<string, number> = {
      Monday: 0,
      Tuesday: 0,
      Wednesday: 0,
      Thursday: 0,
      Friday: 0,
      Saturday: 0,
      Sunday: 0,
    }

    const countCompletionDay = (dateStr: string) => {
      const date = parseISO(dateStr)
      if (date >= thirtyDaysAgo) {
        const dayName = format(date, 'EEEE')
        if (dayCounts[dayName] !== undefined) {
          dayCounts[dayName]++
        }
      }
    }

    tasks.forEach(t => {
      if (t.status === 'completed' && t.updated_at) countCompletionDay(t.updated_at)
    })
    logs.forEach(l => {
      if (l.completed_at) countCompletionDay(l.completed_at)
    })
    completions.forEach(c => {
      if (c.action === 'completed' && c.completed_at) countCompletionDay(c.completed_at)
    })

    let mostProductiveDay = 'None'
    let maxDayCompletions = 0
    Object.entries(dayCounts).forEach(([day, count]) => {
      if (count > maxDayCompletions) {
        maxDayCompletions = count
        mostProductiveDay = day
      }
    })

    if (maxDayCompletions === 0) {
      mostProductiveDay = 'None'
    }

    // 2. Call Gemini for productivity tip
    let aiTip = 'Tackle your highest-priority task before checking email.'
    try {
      const systemPrompt = `You are a professional productivity coach. Given the user's weekly metrics, suggest one short (maximum 1 sentence, no quotes, no markdown) highly actionable productivity tip. Avoid generic tips; base it on their stats if possible (e.g. if their streak is high, encourage maintaining it; if completion rate is low, suggest breaking tasks down).`
      const userMessage = `Today's Completed Items: ${todayCompleted}
      This Week's Completed Items: ${weekCompleted}
      Task Completion Rate: ${completionRate}%
      Productivity Streak: ${currentStreak} days
      Most Productive Day: ${mostProductiveDay}
      Average Daily Completed Items: ${averageDaily}`

      const response = await generateText(systemPrompt, userMessage)
      if (response && response.trim().length > 0) {
        aiTip = response.trim().replace(/^"(.*)"$/, '$1') // Strip outer quotes if any
      }
    } catch (err) {
      console.error('Failed to generate AI productivity tip:', err)
    }

    return NextResponse.json({
      data: {
        todayCompleted,
        weekCompleted,
        completionRate,
        currentStreak,
        mostProductiveDay,
        averageDaily,
        aiTip,
      },
      error: null,
    })
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal server error.'
    return NextResponse.json({ data: null, error: errorMsg }, { status: 500 })
  }
}
