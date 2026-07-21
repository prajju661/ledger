'use client'

import { useEffect, useState } from 'react'
import { TrendingUp, Sparkles, Lightbulb, AlertCircle, Flame, Calendar, Clock, CheckCircle2 } from 'lucide-react'
import { InsightCard } from './InsightCard'
import type { RoutineAnalytics, ActivityAnalytics } from '@/lib/ai/analyticsCalculator'
import type { UserType } from '@/types'

interface InsightsWidgetProps {
  userType: UserType
}

interface InsightsData {
  hasRoutines: boolean
  hasLogs: boolean
  routineAnalytics: RoutineAnalytics | null
  activityAnalytics: ActivityAnalytics | null
  routineInsight: string | null
  activityInsight: string | null
  personalizedTip: string | null
}

export function InsightsWidget({ userType }: InsightsWidgetProps) {
  const [data, setData] = useState<InsightsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchInsights = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/dashboard/insights')
      const json = await res.json()
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to load insights.')
      }
      setData(json.data)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI analytics temporarily offline.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchInsights()
    }, 0)
    return () => clearTimeout(t)
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full animate-pulse">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[240px] rounded-3xl bg-white/[0.02] border border-white/[0.08] p-6 flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-xl bg-white/10" />
              <div className="h-4 bg-white/10 rounded-full w-[70%]" />
              <div className="h-3 bg-white/10 rounded-full w-[90%]" />
              <div className="h-3 bg-white/10 rounded-full w-[60%]" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/[0.08] flex items-center justify-center gap-3 text-xs md:text-sm text-error/90 w-full">
        <AlertCircle size={18} className="shrink-0" />
        <span>{error}</span>
      </div>
    )
  }

  const isElder = userType === 'elder'
  const isHomemaker = userType === 'homemaker'
  const isChild = userType === 'child'

  // Empty state handling
  const noRoutines = data?.hasRoutines === false
  const noLogs = data?.hasLogs === false

  if (noRoutines) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
        <InsightCard
          title="Habit Loops & Routines"
          description="No routines yet. Create your first routine to receive AI insights."
          icon={<TrendingUp size={18} className="text-accent-glow" />}
          accent="emerald"
        >
          <div className="h-[60px] flex items-center justify-center border border-dashed border-white/10 rounded-xl">
            <span className="text-[10px] text-text-muted">Waiting for routines...</span>
          </div>
        </InsightCard>

        <InsightCard
          title="Activity Patterns"
          description="No activity history available yet."
          icon={<Sparkles size={18} className="text-accent-glow" />}
          accent="indigo"
        >
          <div className="h-[60px] flex items-center justify-center border border-dashed border-white/10 rounded-xl">
            <span className="text-[10px] text-text-muted">Waiting for logged history...</span>
          </div>
        </InsightCard>

        <InsightCard
          title="Personalized AI Tips"
          description="Create routines and complete activities to receive tailored recommendations."
          icon={<Lightbulb size={18} className="text-accent-glow" />}
          accent="amber"
        >
          <div className="h-[60px] flex items-center justify-center border border-dashed border-white/10 rounded-xl">
            <span className="text-[10px] text-text-muted">Waiting for user profile context...</span>
          </div>
        </InsightCard>
      </div>
    )
  }

  if (noLogs) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
        <InsightCard
          title="Habit Loops & Routines"
          description="No activity history available yet."
          icon={<TrendingUp size={18} className="text-accent-glow" />}
          accent="emerald"
        >
          <div className="h-[60px] flex items-center justify-center border border-dashed border-white/10 rounded-xl">
            <span className="text-[10px] text-text-muted">Complete routines to activate...</span>
          </div>
        </InsightCard>

        <InsightCard
          title="Activity Patterns"
          description="No activity history available yet."
          icon={<Sparkles size={18} className="text-accent-glow" />}
          accent="indigo"
        >
          <div className="h-[60px] flex items-center justify-center border border-dashed border-white/10 rounded-xl">
            <span className="text-[10px] text-text-muted">Waiting for logged history...</span>
          </div>
        </InsightCard>

        <InsightCard
          title="Personalized AI Tips"
          description="Create routines and complete activities to receive tailored recommendations."
          icon={<Lightbulb size={18} className="text-accent-glow" />}
          accent="amber"
        >
          <div className="h-[60px] flex items-center justify-center border border-dashed border-white/10 rounded-xl">
            <span className="text-[10px] text-text-muted">Waiting for user profile context...</span>
          </div>
        </InsightCard>
      </div>
    )
  }

  const ra = data?.routineAnalytics
  const aa = data?.activityAnalytics

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
      {/* Widget 1: Habit Loops & Routine Insights */}
      {ra && (
        <InsightCard
          title="Habit Loops & Routines"
          description={data.routineInsight || "Consistency leads to success."}
          icon={<TrendingUp size={18} className="text-emerald-400" />}
          accent="emerald"
        >
          <div className="space-y-3 pt-2 text-xs border-t border-white/[0.04]">
            {/* Completion rate progress bar */}
            <div>
              <div className="flex justify-between items-center mb-1 text-[10px] text-text-secondary font-semibold">
                <span>COMPLETION RATE</span>
                <span className="text-emerald-400">{ra.completionRate}%</span>
              </div>
              <div className="w-full bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${ra.completionRate}%` }}
                />
              </div>
            </div>

            {/* Streak & Weekly percentage */}
            <div className="flex justify-between items-center gap-2">
              <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded-lg">
                <Flame size={12} className="text-amber-500 fill-amber-500/20 animate-pulse" />
                <span className="font-bold text-amber-500 text-[10px]">{ra.currentStreak} Day Streak</span>
              </div>
              <div className="text-[10px] text-text-secondary font-medium">
                Weekly Rate: <span className="font-semibold text-text-primary">{ra.weeklyCompletionRate}%</span>
              </div>
            </div>

            {/* Best / Worst Performing */}
            <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
              <div className="bg-white/[0.02] border border-white/[0.04] p-1.5 rounded-lg">
                <span className="text-text-muted block uppercase font-bold text-[8px]">Best Routine</span>
                <span className="font-semibold text-emerald-400 truncate block mt-0.5" title={ra.bestRoutine}>
                  {ra.bestRoutine}
                </span>
              </div>
              <div className="bg-white/[0.02] border border-white/[0.04] p-1.5 rounded-lg">
                <span className="text-text-muted block uppercase font-bold text-[8px]">Most Skipped</span>
                <span className="font-semibold text-error truncate block mt-0.5" title={ra.mostSkippedRoutine}>
                  {ra.mostSkippedRoutine}
                </span>
              </div>
            </div>
          </div>
        </InsightCard>
      )}

      {/* Widget 2: Activity Pattern Analysis */}
      {aa && (
        <InsightCard
          title="Activity Patterns"
          description={data.activityInsight || "Your productivity is highest before lunch."}
          icon={<Sparkles size={18} className="text-indigo-400" />}
          accent="indigo"
        >
          <div className="space-y-3 pt-2 text-xs border-t border-white/[0.04]">
            {/* Completed logs this week */}
            <div className="flex justify-between items-center bg-indigo-500/5 border border-indigo-500/10 p-2 rounded-xl">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-text-secondary">
                <CheckCircle2 size={13} className="text-indigo-400" />
                <span>COMPLETED THIS WEEK</span>
              </div>
              <span className="font-bold text-text-primary text-sm">{aa.completedThisWeek}</span>
            </div>

            {/* Active Day & Peak hour window */}
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-lg flex flex-col justify-between">
                <div className="flex items-center gap-1 text-text-muted">
                  <Calendar size={10} />
                  <span className="uppercase font-bold text-[8px]">Most Active</span>
                </div>
                <span className="font-semibold text-text-primary mt-1 block truncate">
                  {aa.mostActiveDay}
                </span>
              </div>
              <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-lg flex flex-col justify-between">
                <div className="flex items-center gap-1 text-text-muted">
                  <Clock size={10} />
                  <span className="uppercase font-bold text-[8px]">Peak hours</span>
                </div>
                <span className="font-semibold text-text-primary mt-1 block truncate">
                  {aa.peakHours}
                </span>
              </div>
            </div>

            {/* Average completion rate text */}
            <div className="flex justify-between items-center text-[10px] text-text-secondary pt-0.5">
              <span>Avg Daily Completions</span>
              <span className="font-bold text-text-primary">{aa.avgDailyCompletion} / day</span>
            </div>
          </div>
        </InsightCard>
      )}

      {/* Widget 3: Personalized AI Tips */}
      {data && (
        <InsightCard
          title="Personalized AI Tips"
          description={data.personalizedTip || "Take a short walk after breakfast."}
          icon={<Lightbulb size={18} className="text-amber-400" />}
          accent="amber"
        >
          <div className="pt-2 text-xs border-t border-white/[0.04]">
            {/* Sleek dynamic tips alert banner */}
            <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-xl flex items-start gap-2.5">
              <Lightbulb size={14} className="text-amber-500 shrink-0 mt-0.5 animate-pulse-slow" />
              <div className="text-[10px] leading-relaxed text-text-secondary">
                <span className="font-semibold text-amber-500 block mb-0.5">
                  {isElder ? 'CARE TIP FOR SENIORS'
                    : isHomemaker ? 'HOUSEHOLD EFFICIENCY'
                    : isChild ? 'STUDENT TIP'
                    : 'PRODUCTIVITY TIP'}
                </span>
                This advice is custom-tailored to your dynamic routines, upcoming items, and active goals.
              </div>
            </div>
          </div>
        </InsightCard>
      )}
    </div>
  )
}
