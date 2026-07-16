'use client'

import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import type { AccentColor } from '@/types'

interface InsightCardProps {
  title: string
  description: string
  icon: React.ReactNode
  accent?: AccentColor
}

export function InsightCard({ title, description, icon, accent = 'none' }: InsightCardProps) {
  return (
    <GlassCard
      accent={accent}
      className="p-5 h-full flex flex-col justify-between border border-white/[0.08] hover:border-white/[0.15] bg-white/[0.01] select-none"
    >
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="p-2.5 rounded-xl bg-white/[0.04] text-text-secondary">
            {icon}
          </div>
          <Badge
            variant="default"
            className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border-white/[0.08] text-text-muted"
          >
            Coming Soon
          </Badge>
        </div>
        <h4 className="text-sm font-bold text-text-primary mb-1">
          {title}
        </h4>
        <p className="text-xs text-text-secondary leading-relaxed">
          {description}
        </p>
      </div>
    </GlassCard>
  )
}
