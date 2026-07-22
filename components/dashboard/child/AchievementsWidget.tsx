'use client'

import { Trophy, Award, Flame, Star, Lock, CheckCircle2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import type { ChildHomework } from '@/types'

interface AchievementsWidgetProps {
  homework: ChildHomework[]
  loading: boolean
}

export function AchievementsWidget({ homework, loading }: AchievementsWidgetProps) {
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
  const completedCount = completed.length

  // Achievement logic
  const hasFirstHomework = completedCount >= 1
  const hasHomeworkMaster = completedCount >= 25

  // Streak logic
  const compDates = Array.from(new Set(
    completed.map((h) => h.updated_at.split('T')[0])
  )).sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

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
  const hasStudyStreak = currentStreak >= 5

  // Perfect week logic
  const today = new Date()
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(today.getDate() - 7)
  const weeklyHomework = homework.filter((h) => {
    const due = new Date(h.due_date)
    return due >= sevenDaysAgo && due <= today
  })
  const hasPerfectWeek = weeklyHomework.length > 0 && weeklyHomework.every((h) => h.status === 'completed')

  const achievementsList = [
    {
      id: 'first-homework',
      title: '🎉 First Homework',
      description: 'Complete your first homework task',
      unlocked: hasFirstHomework,
      progress: hasFirstHomework ? 100 : 0,
      icon: Award,
      color: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    },
    {
      id: 'study-streak',
      title: '🔥 Study Streak',
      description: 'Complete homework on 5 consecutive days',
      unlocked: hasStudyStreak,
      progress: Math.min(Math.round((currentStreak / 5) * 100), 100),
      icon: Flame,
      color: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    },
    {
      id: 'homework-master',
      title: '🏅 Homework Master',
      description: 'Complete 25 homework assignments',
      unlocked: hasHomeworkMaster,
      progress: Math.min(Math.round((completedCount / 25) * 100), 100),
      icon: Trophy,
      color: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20',
    },
    {
      id: 'perfect-week',
      title: '⭐ Perfect Week',
      description: 'Complete all homework due in the last 7 days',
      unlocked: hasPerfectWeek,
      progress: hasPerfectWeek ? 100 : 0,
      icon: Star,
      color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    },
  ]

  const unlockedCount = achievementsList.filter((a) => a.unlocked).length

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px]">
      <div className="w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <div>
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              🏆 Achievements
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Unlock fun trophies as you finish tasks
            </p>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/[0.06] border border-white/[0.08] px-2.5 py-1 rounded-full text-text-primary">
            {unlockedCount} / {achievementsList.length} Unlocked
          </span>
        </div>

        {/* Achievements list */}
        <div className="space-y-3">
          {achievementsList.map((ach) => {
            const Icon = ach.icon
            return (
              <div
                key={ach.id}
                className={`p-3 rounded-xl border flex items-center justify-between transition-all duration-300 ${
                  ach.unlocked
                    ? 'bg-white/[0.02] border-white/[0.06]'
                    : 'bg-black/20 border-white/[0.04] opacity-50'
                }`}
              >
                <div className="flex items-center gap-3 max-w-[75%]">
                  <div className={`p-2.5 rounded-xl border shrink-0 ${ach.color}`}>
                    {ach.unlocked ? <Icon size={18} /> : <Lock size={18} className="text-text-muted" />}
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-text-primary truncate">
                      {ach.title}
                    </h4>
                    <p className="text-[10px] text-text-secondary truncate mt-0.5">
                      {ach.description}
                    </p>
                    
                    {/* Tiny Progress Bar */}
                    <div className="w-24 mt-2">
                      <div className="flex justify-between text-[8px] text-text-muted font-semibold mb-0.5">
                        <span>PROGRESS</span>
                        <span>{ach.progress}%</span>
                      </div>
                      <div className="w-full bg-white/[0.06] rounded-full h-1 overflow-hidden">
                        <div
                          className="bg-accent-primary h-1 rounded-full transition-all duration-300"
                          style={{ width: `${ach.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {ach.unlocked ? (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  ) : (
                    <Lock size={16} className="text-text-muted" />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </GlassCard>
  )
}
