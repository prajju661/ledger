'use client'

import { Sparkles, RefreshCw } from 'lucide-react'
import { GoalStepList } from './GoalStepList'
import { GoalMilestoneList } from './GoalMilestoneList'
import type { GoalPlan } from '@/types'

interface GoalPlanCardProps {
  plan: GoalPlan
}

export function GoalPlanCard({ plan }: GoalPlanCardProps) {
  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="p-4 rounded-xl bg-accent-primary/5 border border-accent-primary/15">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={14} className="text-accent-glow" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-accent-glow">
            AI Goal Summary
          </span>
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">{plan.summary}</p>
      </div>

      {/* Steps + Milestones side-by-side on wider modals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <GoalStepList steps={plan.dailySteps} />
        <GoalMilestoneList milestones={plan.weeklyMilestones} />
      </div>

      {/* Suggested routines */}
      {plan.suggestedRoutines.length > 0 && (
        <div>
          <h4 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">
            Suggested Routines
          </h4>
          <div className="flex flex-wrap gap-2">
            {plan.suggestedRoutines.map((r, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs text-text-secondary"
              >
                <RefreshCw size={12} className="text-info shrink-0" />
                <span className="font-medium text-text-primary">{r.title}</span>
                <span className="text-text-muted capitalize">· {r.frequency}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
