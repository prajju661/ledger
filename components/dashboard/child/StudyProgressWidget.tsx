'use client'

import { useState, useEffect } from 'react'
import { BookOpen, Flame, Lightbulb } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import type { ChildHomework } from '@/types'

interface StudyProgressWidgetProps {
  homework: ChildHomework[]
  loading: boolean
}

export function StudyProgressWidget({ homework, loading }: StudyProgressWidgetProps) {
  const [tip, setTip] = useState<string | null>(null)
  const [loadingTip, setLoadingTip] = useState(false)

  const fetchTip = async () => {
    setLoadingTip(true)
    try {
      const res = await fetch('/api/dashboard/study-tip')
      const json = await res.json()
      if (res.ok && json.data) {
        setTip(json.data.tip)
      }
    } catch {
      // Graceful fallback
      setTip('Review mathematics before starting new chapters.')
    } finally {
      setLoadingTip(false)
    }
  }

  useEffect(() => {
    if (!loading && homework.length > 0) {
      const t = setTimeout(() => {
        void fetchTip()
      }, 0)
      return () => clearTimeout(t)
    }
  }, [loading, homework.length])

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[300px]">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-white/10 rounded w-[40%]" />
          <div className="h-20 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  const completed = homework.filter((h) => h.status === 'completed')
  const pending = homework.filter((h) => h.status === 'pending')
  const totalCount = homework.length
  
  const completionRate = totalCount > 0 ? Math.round((completed.length / totalCount) * 100) : 0

  // Study streak: consecutive days of completed tasks
  const compDates = Array.from(new Set(
    completed.map((h) => h.updated_at.split('T')[0])
  )).sort((a, b) => new Date(b).getTime() - new Date(a).getTime()) // newest first

  let currentStreak = 0
  if (compDates.length > 0) {
    currentStreak = 1
    for (let i = 1; i < compDates.length; i++) {
      const prev = new Date(compDates[i - 1])
      const curr = new Date(compDates[i])
      const diffDays = Math.abs((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24))
      if (diffDays <= 1.5) {
        currentStreak++
      } else {
        break
      }
    }
  }

  // Weekly progress (homework due/completed in last 7 days)
  const today = new Date()
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(today.getDate() - 7)

  const weeklyHomework = homework.filter((h) => {
    const due = new Date(h.due_date)
    return due >= sevenDaysAgo && due <= today
  })
  const weeklyCompleted = weeklyHomework.filter((h) => h.status === 'completed')
  const weeklyProgressPercentage = weeklyHomework.length > 0 
    ? Math.round((weeklyCompleted.length / weeklyHomework.length) * 100)
    : 0

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px]">
      <div className="w-full">
        {/* Header */}
        <div className="mb-5">
          <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
            🎓 Study Progress
          </h3>
          <p className="text-xs text-text-secondary mt-0.5">
            Monitor streaks, progress, and AI recommendations
          </p>
        </div>

        {totalCount === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <BookOpen size={32} className="text-text-muted mb-2 animate-pulse" />
            <p className="text-sm font-semibold text-text-secondary">No study metrics yet.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[200px]">
              Add and complete homework tasks to generate insights!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Completion rate bar */}
            <div>
              <div className="flex justify-between items-center mb-1 text-[10px] text-text-secondary font-bold uppercase tracking-wider">
                <span>COMPLETION RATE</span>
                <span className="text-emerald-400 font-bold">{completionRate}%</span>
              </div>
              <div className="w-full bg-white/[0.06] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>

            {/* Weekly progress bar */}
            <div>
              <div className="flex justify-between items-center mb-1 text-[10px] text-text-secondary font-bold uppercase tracking-wider">
                <span>WEEKLY PROGRESS</span>
                <span className="text-indigo-400 font-bold">{weeklyCompleted.length}/{weeklyHomework.length} Done</span>
              </div>
              <div className="w-full bg-white/[0.06] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${weeklyProgressPercentage}%` }}
                />
              </div>
            </div>

            {/* Counts grid */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl text-center">
                <span className="text-[9px] font-bold text-text-muted block uppercase">Completed</span>
                <span className="text-base font-black text-emerald-400 mt-0.5 block">{completed.length}</span>
              </div>
              <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl text-center">
                <span className="text-[9px] font-bold text-text-muted block uppercase">Pending</span>
                <span className="text-base font-black text-indigo-400 mt-0.5 block">{pending.length}</span>
              </div>
              <div className="bg-white/[0.02] border border-white/[0.04] p-2.5 rounded-xl text-center flex flex-col justify-center items-center">
                <div className="flex items-center gap-0.5 text-amber-500">
                  <Flame size={12} className="fill-amber-500/20" />
                  <span className="text-[9px] font-bold uppercase">Streak</span>
                </div>
                <span className="text-base font-black text-amber-400 mt-0.5 block">{currentStreak} Days</span>
              </div>
            </div>

            {/* AI Tip card */}
            <div className="bg-amber-500/5 border border-amber-500/10 p-3 rounded-xl flex items-start gap-2.5 mt-2">
              <Lightbulb size={16} className="text-amber-400 shrink-0 mt-0.5 animate-pulse" />
              <div className="text-[10px] leading-relaxed text-text-secondary">
                <span className="font-bold text-amber-400 block mb-0.5 uppercase tracking-wide">AI Study Tip</span>
                {loadingTip ? (
                  <span className="animate-pulse block h-3 bg-white/10 rounded w-[80%] mt-1" />
                ) : (
                  <span>&ldquo;{tip || 'Create more learning tasks to unlock personalized advice.'}&rdquo;</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  )
}
