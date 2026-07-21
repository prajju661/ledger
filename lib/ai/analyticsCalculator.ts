import type { Routine, RoutineCompletion, ActivityLog } from '@/types'
import { format, parseISO } from 'date-fns'

export interface RoutineAnalytics {
  completionRate: number
  currentStreak: number
  bestRoutine: string
  mostSkippedRoutine: string
  weeklyCompletionRate: number
}

export interface ActivityAnalytics {
  mostActiveDay: string
  peakHours: string
  completedThisWeek: number
  avgDailyCompletion: number
}

export function calculateRoutineAnalytics(
  routines: Routine[],
  completions: RoutineCompletion[]
): RoutineAnalytics {
  if (routines.length === 0) {
    return {
      completionRate: 0,
      currentStreak: 0,
      bestRoutine: 'None',
      mostSkippedRoutine: 'None',
      weeklyCompletionRate: 0,
    }
  }

  const completed = completions.filter(c => c.action === 'completed')
  const skipped = completions.filter(c => c.action === 'skipped')

  const totalActions = completed.length + skipped.length
  const completionRate = totalActions > 0 ? Math.round((completed.length / totalActions) * 100) : 0

  // Streaks calculation per routine
  let maxStreak = 0
  routines.forEach(routine => {
    const routineComps = completions
      .filter(c => c.routine_id === routine.id && c.action === 'completed')
      .sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime())

    if (routineComps.length === 0) return

    let currentStreak = 0
    const intervalDays =
      routine.frequency === 'daily' ? 1
      : routine.frequency === 'weekly' ? (routine.interval ?? 1) * 7
      : routine.frequency === 'monthly' ? (routine.interval ?? 1) * 30
      : (routine.interval ?? 1)

    const tolerance = intervalDays * 2 + 1

    for (let i = 0; i < routineComps.length; i++) {
      if (i === 0) {
        currentStreak = 1
        continue
      }
      const prev = new Date(routineComps[i - 1].completed_at)
      const curr = new Date(routineComps[i].completed_at)
      const diff = Math.abs((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24))

      if (diff <= tolerance) {
        currentStreak++
      } else {
        break
      }
    }
    if (currentStreak > maxStreak) {
      maxStreak = currentStreak
    }
  })

  // Best performing routine (most completions)
  const completionsCount: Record<string, number> = {}
  completed.forEach(c => {
    const r = routines.find(rt => rt.id === c.routine_id)
    if (r) {
      completionsCount[r.title] = (completionsCount[r.title] || 0) + 1
    }
  })
  let bestRoutine = 'None'
  let maxComps = 0
  Object.entries(completionsCount).forEach(([title, count]) => {
    if (count > maxComps) {
      maxComps = count
      bestRoutine = title
    }
  })

  // Most skipped routine
  const skipsCount: Record<string, number> = {}
  skipped.forEach(c => {
    const r = routines.find(rt => rt.id === c.routine_id)
    if (r) {
      skipsCount[r.title] = (skipsCount[r.title] || 0) + 1
    }
  })
  let mostSkippedRoutine = 'None'
  let maxSkips = 0
  Object.entries(skipsCount).forEach(([title, count]) => {
    if (count > maxSkips) {
      maxSkips = count
      mostSkippedRoutine = title
    }
  })

  // Weekly completion rate: completions in last 7 days / expected dues in last 7 days
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const compsLast7Days = completed.filter(c => new Date(c.completed_at) >= sevenDaysAgo).length
  const skipsLast7Days = skipped.filter(c => new Date(c.completed_at) >= sevenDaysAgo).length
  const totalWeekly = compsLast7Days + skipsLast7Days
  const weeklyCompletionRate = totalWeekly > 0 ? Math.round((compsLast7Days / totalWeekly) * 100) : 0

  return {
    completionRate,
    currentStreak: maxStreak,
    bestRoutine,
    mostSkippedRoutine,
    weeklyCompletionRate,
  }
}

export function calculateActivityAnalytics(
  logs: ActivityLog[]
): ActivityAnalytics {
  if (logs.length === 0) {
    return {
      mostActiveDay: 'None',
      peakHours: 'None',
      completedThisWeek: 0,
      avgDailyCompletion: 0,
    }
  }

  // Most active day calculation
  const dayCounts: Record<string, number> = {}
  logs.forEach(l => {
    const day = format(parseISO(l.completed_at), 'EEEE')
    dayCounts[day] = (dayCounts[day] || 0) + 1
  })
  let mostActiveDay = 'None'
  let maxDayCount = 0
  Object.entries(dayCounts).forEach(([day, count]) => {
    if (count > maxDayCount) {
      maxDayCount = count
      mostActiveDay = day
    }
  })

  // Peak hours calculation
  const hourCounts: Record<number, number> = {}
  logs.forEach(l => {
    const hour = new Date(l.completed_at).getHours()
    hourCounts[hour] = (hourCounts[hour] || 0) + 1
  })
  let peakHourStart = -1
  let maxHourCount = 0
  Object.entries(hourCounts).forEach(([hStr, count]) => {
    const h = parseInt(hStr, 10)
    if (count > maxHourCount) {
      maxHourCount = count
      peakHourStart = h
    }
  })

  let peakHours = 'None'
  if (peakHourStart !== -1) {
    const formatHour = (h: number) => {
      const ampm = h >= 12 ? 'PM' : 'AM'
      const displayHour = h % 12 === 0 ? 12 : h % 12
      return `${displayHour} ${ampm}`
    }
    // Define a 3-hour window
    const peakHourEnd = (peakHourStart + 3) % 24
    peakHours = `${formatHour(peakHourStart)} – ${formatHour(peakHourEnd)}`
  }

  // Completed this week (last 7 days)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const completedThisWeek = logs.filter(l => new Date(l.completed_at) >= sevenDaysAgo).length
  const avgDailyCompletion = parseFloat((completedThisWeek / 7).toFixed(1))

  return {
    mostActiveDay,
    peakHours,
    completedThisWeek,
    avgDailyCompletion,
  }
}
