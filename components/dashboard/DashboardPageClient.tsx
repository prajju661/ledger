'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { DashboardHeader } from './DashboardHeader'
import { DashboardSection } from './DashboardSection'
import { dashboardConfig } from './dashboardConfig'
import { staggerContainer, fadeInUp } from '@/lib/animations'
import type { Routine, ActivityLog, UserType } from '@/types'

interface DashboardStats {
  totalItems: number
  pendingRoutines: number
  activitiesThisMonth: number
  aiChatsToday: number
  sparklines: {
    items: number[]
    routines: number[]
    logs: number[]
    ai: number[]
  }
}

interface DashboardPageClientProps {
  userName: string
  avatarUrl?: string | null
  stats: DashboardStats
  routines: Routine[]
  logs: ActivityLog[]
  userType?: UserType | null
}

export function DashboardPageClient({
  userName,
  avatarUrl,
  stats,
  routines,
  logs,
  userType,
}: DashboardPageClientProps) {
  const resolvedType = userType || 'professional'
  const sections = dashboardConfig[resolvedType] || dashboardConfig.professional

  // Local state to keep quick action additions reactive
  const [localRoutines, setLocalRoutines] = useState<Routine[]>(routines)
  const [localLogs, setLocalLogs] = useState<ActivityLog[]>(logs)

  const handleRoutineAdded = (newRoutine: Routine) => {
    setLocalRoutines((prev) => [newRoutine, ...prev].slice(0, 5))
  }

  const handleLogAdded = (newLog: ActivityLog) => {
    setLocalLogs((prev) => [newLog, ...prev].slice(0, 5))
  }

  return (
    <motion.div
      className="space-y-8 max-w-6xl mx-auto pb-12"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      {/* 👋 Greeting Header (Always at the top) */}
      <motion.div variants={fadeInUp}>
        <DashboardHeader name={userName} avatarUrl={avatarUrl} />
      </motion.div>

      {/* Configuration-driven Dashboard Sections */}
      {sections.map((section) => (
        <motion.div key={section.id} variants={fadeInUp}>
          <DashboardSection
            section={section}
            stats={stats}
            routines={localRoutines}
            logs={localLogs}
            userName={userName}
            userType={resolvedType}
            onRoutineAdded={handleRoutineAdded}
            onLogAdded={handleLogAdded}
          />
        </motion.div>
      ))}
    </motion.div>
  )
}
