'use client'

import { WidgetRenderer } from './WidgetRenderer'
import type { DashboardSectionConfig } from './dashboardConfig'
import type { Routine, ActivityLog, UserType, Profile, HomeworkState } from '@/types'

interface DashboardSectionProps {
  section: DashboardSectionConfig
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

export function DashboardSection({
  section,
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
}: DashboardSectionProps) {
  const renderWidgets = () => {
    switch (section.layout) {
      case 'cols-2':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            {section.widgets.map((widget) => (
              <WidgetRenderer
                key={widget.id}
                widget={widget}
                stats={stats}
                routines={routines}
                logs={logs}
                userName={userName}
                userType={userType}
                onRoutineAdded={onRoutineAdded}
                onLogAdded={onLogAdded}
                profile={profile}
                todayMedicines={todayMedicines}
                homeworkState={homeworkState}
              />
            ))}
          </div>
        )

      case 'grid-3':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {section.widgets.map((widget) => (
              <WidgetRenderer
                key={widget.id}
                widget={widget}
                stats={stats}
                routines={routines}
                logs={logs}
                userName={userName}
                userType={userType}
                onRoutineAdded={onRoutineAdded}
                onLogAdded={onLogAdded}
                profile={profile}
                todayMedicines={todayMedicines}
                homeworkState={homeworkState}
              />
            ))}
          </div>
        )

      case 'single':
      default:
        return (
          <div className="w-full">
            {section.widgets.map((widget) => (
              <WidgetRenderer
                key={widget.id}
                widget={widget}
                stats={stats}
                routines={routines}
                logs={logs}
                userName={userName}
                userType={userType}
                onRoutineAdded={onRoutineAdded}
                onLogAdded={onLogAdded}
                profile={profile}
                todayMedicines={todayMedicines}
                homeworkState={homeworkState}
              />
            ))}
          </div>
        )
    }
  }

  return (
    <section className="space-y-4 w-full">
      {(section.title || section.description) && (
        <div className="flex flex-col gap-1 px-1">
          {section.title && (
            <h2 className="text-base md:text-lg font-bold text-text-primary tracking-tight">
              {section.title}
            </h2>
          )}
          {section.description && (
            <p className="text-xs text-text-secondary">
              {section.description}
            </p>
          )}
        </div>
      )}
      <div className="w-full">{renderWidgets()}</div>
    </section>
  )
}
