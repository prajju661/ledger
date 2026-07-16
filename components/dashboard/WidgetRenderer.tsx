'use client'

import {
  BookOpen,
  GraduationCap,
  Trophy,
  CheckSquare,
  Calendar,
  BarChart2,
  ShoppingBag,
  Utensils,
  DollarSign,
  Pill,
  Activity,
  AlertTriangle,
  HelpCircle,
  TrendingUp,
  Sparkles,
  Lightbulb,
} from 'lucide-react'
import { UpcomingRoutines } from './UpcomingRoutines'
import { RecentActivity } from './RecentActivity'
import { QuickActions } from './QuickActions'
import { AISummaryCard } from './AISummaryCard'
import { InsightCard } from './InsightCard'
import { WidgetCard } from './WidgetCard'
import type { WidgetConfig } from './dashboardConfig'
import type { Routine, ActivityLog, UserType } from '@/types'

interface WidgetRendererProps {
  widget: WidgetConfig
  stats: {
    totalItems: number
    pendingRoutines: number
    activitiesThisMonth: number
    aiChatsToday: number
  }
  routines: Routine[]
  logs: ActivityLog[]
  userName: string
  userType?: UserType | null
  onRoutineAdded?: (routine: Routine) => void
  onLogAdded?: (log: ActivityLog) => void
}

const iconMap = {
  BookOpen,
  GraduationCap,
  Trophy,
  CheckSquare,
  Calendar,
  BarChart2,
  ShoppingBag,
  Utensils,
  DollarSign,
  Pill,
  Activity,
  AlertTriangle,
}

export function WidgetRenderer({
  widget,
  stats,
  routines,
  logs,
  userName,
  userType,
  onRoutineAdded,
  onLogAdded,
}: WidgetRendererProps) {
  switch (widget.type) {
    case 'upcoming-routines':
      return <UpcomingRoutines initialRoutines={routines} />

    case 'recent-activity':
      return <RecentActivity logs={logs} />

    case 'quick-actions':
      return (
        <QuickActions
          userType={userType}
          onRoutineAdded={onRoutineAdded}
          onLogAdded={onLogAdded}
        />
      )

    case 'ai-chat':
      return (
        <AISummaryCard
          userName={userName}
          pendingRoutines={stats.pendingRoutines}
          activitiesThisMonth={stats.activitiesThisMonth}
        />
      )

    case 'insights':
      return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          <InsightCard
            title="Habit Loops & Routines"
            description="AI-driven analysis of your routine completion streaks and optimal times coming soon."
            icon={<TrendingUp size={18} className="text-success" />}
            accent="emerald"
          />
          <InsightCard
            title="Activity Patterns"
            description="We will identify correlations between logged tasks, productivity hours, and energy levels."
            icon={<Sparkles size={18} className="text-accent-glow" />}
            accent="indigo"
          />
          <InsightCard
            title="Personalized AI Tips"
            description="Receive proactive recommendations on item placement and habit building from your assistant."
            icon={<Lightbulb size={18} className="text-warning" />}
            accent="amber"
          />
        </div>
      )

    case 'role-widget': {
      const IconComponent =
        iconMap[widget.icon as keyof typeof iconMap] || HelpCircle
      return (
        <WidgetCard
          title={widget.title}
          description={widget.description || ''}
          icon={<IconComponent size={24} />}
          accent={widget.accent}
        />
      )
    }

    default:
      return null
  }
}
