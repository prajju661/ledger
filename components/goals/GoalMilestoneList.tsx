'use client'

import { CalendarCheck } from 'lucide-react'

interface GoalMilestoneListProps {
  milestones: string[]
}

export function GoalMilestoneList({ milestones }: GoalMilestoneListProps) {
  if (!milestones.length) return null

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">
        Weekly Milestones
      </h4>
      <ol className="space-y-2">
        {milestones.map((milestone, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-text-secondary">
            <span className="shrink-0 mt-0.5">
              <CalendarCheck size={15} className="text-info opacity-80" />
            </span>
            <span className="leading-relaxed">{milestone}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
