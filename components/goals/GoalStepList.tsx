'use client'

import { CheckCircle2 } from 'lucide-react'

interface GoalStepListProps {
  steps: string[]
}

export function GoalStepList({ steps }: GoalStepListProps) {
  if (!steps.length) return null

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-bold uppercase tracking-widest text-text-muted mb-3">
        Daily Steps
      </h4>
      <ol className="space-y-2">
        {steps.map((step, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-text-secondary">
            <span className="shrink-0 mt-0.5">
              <CheckCircle2 size={15} className="text-success opacity-70" />
            </span>
            <span className="leading-relaxed">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
