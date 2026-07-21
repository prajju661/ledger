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
} from 'lucide-react'
import { UpcomingRoutines } from './UpcomingRoutines'
import { RecentActivity } from './RecentActivity'
import { QuickActions } from './QuickActions'
import { AISummaryCard } from './AISummaryCard'
import { InsightsWidget } from './InsightsWidget'
import { WidgetCard } from './WidgetCard'
import { EmergencyCard } from '../emergency/EmergencyCard'
import { HomeworkTrackerWidget } from './child/HomeworkTrackerWidget'
import { StudyProgressWidget } from './child/StudyProgressWidget'
import { AchievementsWidget } from './child/AchievementsWidget'
import type { WidgetConfig } from './dashboardConfig'
import type { Routine, ActivityLog, UserType, Profile, HomeworkState } from '@/types'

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
  profile?: Profile | null
  todayMedicines?: Routine[]
  homeworkState?: HomeworkState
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
  profile,
  todayMedicines,
  homeworkState,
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

    case 'insights': {
      const resolvedType = userType || 'professional'
      return <InsightsWidget userType={resolvedType} />
    }

    case 'role-widget': {
      if (userType === 'child') {
        const {
          homework = [],
          loading = true,
          addHomework = async () => false,
          updateHomework = async () => false,
          deleteHomework = async () => false,
        } = homeworkState || {}
        if (widget.id === 'homework') {
          return (
            <HomeworkTrackerWidget
              homework={homework}
              loading={loading}
              addHomework={addHomework}
              updateHomework={updateHomework}
              deleteHomework={deleteHomework}
            />
          )
        }
        if (widget.id === 'study') {
          return (
            <StudyProgressWidget
              homework={homework}
              loading={loading}
            />
          )
        }
        if (widget.id === 'achievements') {
          return (
            <AchievementsWidget
              homework={homework}
              loading={loading}
            />
          )
        }
      }

      if (widget.id === 'emergency' && userType === 'elder') {
        return (
          <EmergencyCard
            profile={profile || null}
            todayMedicines={todayMedicines || []}
          />
        )
      }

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
