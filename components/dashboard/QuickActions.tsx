'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ActionCard } from './ActionCard'
import { quickActionsConfig } from './quickActionsConfig'
import { AddItemModal } from '@/components/items/AddItemModal'
import { AddRoutineModal } from '@/components/routines/AddRoutineModal'
import { GoalPlannerDialog } from '@/components/goals/GoalPlannerDialog'
import { SearchDialog } from '@/components/search/SearchDialog'
import type { Item, Routine, ActivityLog, UserType } from '@/types'

interface QuickActionsProps {
  userType?: UserType | null
  onItemAdded?: (item: Item) => void
  onRoutineAdded?: (routine: Routine) => void
  onLogAdded?: (log: ActivityLog) => void
}

type ModalKey = 'item' | 'routine' | 'goal' | 'search' | null

export function QuickActions({
  userType,
  onItemAdded,
  onRoutineAdded,
}: QuickActionsProps) {
  const [openModal, setOpenModal] = useState<ModalKey>(null)
  const router = useRouter()

  // Pick the role's action list, fall back to professional
  const resolvedType: UserType = userType ?? 'professional'
  const actions = quickActionsConfig[resolvedType] ?? quickActionsConfig.professional

  const buildHandler = (cfg: (typeof actions)[number]) => () => {
    if (cfg.action === 'ai') {
      router.push(`/dashboard/ai-chat?message=${encodeURIComponent(cfg.aiPrompt)}`)
    } else if (cfg.action === 'modal') {
      setOpenModal(cfg.modal)
    } else {
      router.push(cfg.href)
    }
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full">
        {actions.map((cfg) => (
          <ActionCard
            key={cfg.id}
            id={cfg.id}
            title={cfg.title}
            description={cfg.description}
            icon={cfg.icon}
            accent={cfg.accent}
            isAI={cfg.action === 'ai'}
            onClick={buildHandler(cfg)}
          />
        ))}
      </div>

      {/* Item modal */}
      <AddItemModal
        isOpen={openModal === 'item'}
        onClose={() => setOpenModal(null)}
        onSave={(item) => {
          onItemAdded?.(item)
          setOpenModal(null)
        }}
      />

      {/* Routine modal */}
      <AddRoutineModal
        isOpen={openModal === 'routine'}
        onClose={() => setOpenModal(null)}
        onSave={(routine) => {
          onRoutineAdded?.(routine)
          setOpenModal(null)
        }}
      />

      {/* Goal Planner dialog */}
      <GoalPlannerDialog
        isOpen={openModal === 'goal'}
        onClose={() => setOpenModal(null)}
        userType={resolvedType}
      />

      {/* Smart Search dialog */}
      <SearchDialog
        isOpen={openModal === 'search'}
        onClose={() => setOpenModal(null)}
      />
    </>
  )
}
