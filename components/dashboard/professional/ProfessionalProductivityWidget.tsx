'use client'

import { BarChart2, Flame, Award, Lightbulb, Sparkles, TrendingUp, Info } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { useProfessionalProductivity } from '@/hooks/useProfessionalProductivity'

export function ProfessionalProductivityWidget() {
  const { stats, loading, error } = useProfessionalProductivity(true)

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[360px]">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-white/10 rounded w-[45%]" />
          <div className="h-4 bg-white/10 rounded w-[70%]" />
          <div className="h-20 bg-white/5 rounded" />
          <div className="h-20 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  const {
    todayCompleted = 0,
    weekCompleted = 0,
    completionRate = 0,
    currentStreak = 0,
    mostProductiveDay = 'None',
    averageDaily = 0.0,
    aiTip = 'Tackle your highest-priority task before checking email.',
  } = stats || {}

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px] glow-emerald">
      <div className="w-full space-y-5">
        {/* Header */}
        <div>
          <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
            📈 Productivity Logs
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Real-time analytics and habit loops
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Completion Rate Card */}
          <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">
                Completion Rate
              </span>
              <TrendingUp size={12} className="text-emerald-400" />
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-lg font-extrabold text-white">{completionRate}%</span>
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-white/5 h-1.5 rounded-full mt-2 overflow-hidden">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>

          {/* Streak Card */}
          <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider">
                Current Streak
              </span>
              <Flame size={12} className="text-amber-500 animate-pulse" />
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-lg font-extrabold text-white">{currentStreak}</span>
              <span className="text-[10px] text-text-secondary">Days</span>
            </div>
            <span className="text-[8px] text-text-muted mt-2 block">
              {currentStreak > 0 ? '🔥 Keep the streak alive!' : 'Completions build streaks'}
            </span>
          </div>

          {/* Completed Today & This Week */}
          <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
            <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block">
              Completions
            </span>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-white block">{todayCompleted}</span>
                <span className="text-[8px] text-text-muted">Today</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-white block">{weekCompleted}</span>
                <span className="text-[8px] text-text-muted">This Week</span>
              </div>
            </div>
          </div>

          {/* Daily Average & Best Day */}
          <div className="bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
            <span className="text-[9px] font-bold text-text-secondary uppercase tracking-wider block">
              Focus Benchmarks
            </span>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-emerald-400 block">{averageDaily}</span>
                <span className="text-[8px] text-text-muted">Avg / Day</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold text-cyan-400 block truncate max-w-[65px]" title={mostProductiveDay}>
                  {mostProductiveDay}
                </span>
                <span className="text-[8px] text-text-muted">Peak Day</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI productivity tip */}
        <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl relative overflow-hidden flex gap-2.5 items-start">
          <div className="absolute right-0 bottom-0 translate-x-1 translate-y-1 text-emerald-500/10 shrink-0">
            <Sparkles size={48} />
          </div>
          <div className="mt-0.5 p-1 rounded bg-emerald-500/10 text-emerald-400 shrink-0">
            <Lightbulb size={14} className="animate-bounce" />
          </div>
          <div className="space-y-0.5 z-10">
            <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider block">
              AI Productivity Tip
            </span>
            <p className="text-[11px] font-medium text-text-primary leading-relaxed">
              {aiTip}
            </p>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
