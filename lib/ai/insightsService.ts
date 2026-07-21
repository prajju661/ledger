import { generateText } from './gemini'
import type { RoutineAnalytics, ActivityAnalytics } from './analyticsCalculator'
import type { UserType, Routine, Goal, ActivityLog } from '@/types'

export async function generateAIInsights(
  userType: UserType,
  routineAnalytics: RoutineAnalytics,
  activityAnalytics: ActivityAnalytics,
  routines: Routine[],
  goals: Goal[],
  recentLogs: ActivityLog[]
): Promise<{
  routineInsight: string
  activityInsight: string
  personalizedTip: string
}> {
  const systemPrompt = `You are LifeGuide AI's analytics summarizer. Your task is to generate three short, highly actionable insights based on the calculated metrics and user type.
You MUST respond with ONLY valid JSON (no markdown fences, no extra text) in this exact shape:
{
  "routineInsight": "A 1-sentence insight about their routine completion patterns, e.g., 'You are most consistent during mornings.'",
  "activityInsight": "A 1-sentence insight about their activity logging times and patterns, e.g., 'Your productivity is highest before lunch.'",
  "personalizedTip": "A 1-sentence personalized daily recommendation tailored to their role and context, e.g., 'Schedule your hardest work before 10 AM.'"
}`

  const userMessage = `User Type: ${userType}

Routine Analytics:
- Completion Rate: ${routineAnalytics.completionRate}%
- Current Streak: ${routineAnalytics.currentStreak} days
- Best Performing: ${routineAnalytics.bestRoutine}
- Most Skipped: ${routineAnalytics.mostSkippedRoutine}
- Weekly Completion Rate: ${routineAnalytics.weeklyCompletionRate}%

Activity Analytics:
- Most Active Day: ${activityAnalytics.mostActiveDay}
- Peak Hour Window: ${activityAnalytics.peakHours}
- Logged Tasks This Week: ${activityAnalytics.completedThisWeek}
- Average Daily Completion: ${activityAnalytics.avgDailyCompletion}

Context Details:
- Active Routines: ${routines.map(r => r.title).join(', ') || 'None'}
- Active Goals: ${goals.map(g => g.title).join(', ') || 'None'}
- Recent Activities: ${recentLogs.map(l => l.title).join(', ') || 'None'}`

  try {
    const raw = await generateText(systemPrompt, userMessage)
    const parsed = JSON.parse(raw.trim())
    return {
      routineInsight: parsed.routineInsight || "Consistency leads to success.",
      activityInsight: parsed.activityInsight || "Keep up the productivity.",
      personalizedTip: parsed.personalizedTip || "Keep working towards your goals."
    }
  } catch (err) {
    console.error('Failed to parse AI insights JSON:', err)
    // Return graceful fallbacks
    return {
      routineInsight: "You are making steady progress on your routines.",
      activityInsight: "Your activity logging pattern is forming well.",
      personalizedTip: userType === 'elder' ? "Take a short walk after breakfast."
        : userType === 'child' ? "Finish homework before playtime."
        : userType === 'homemaker' ? "Plan shopping before meal preparation."
        : "Schedule your hardest work before 10 AM."
    }
  }
}
