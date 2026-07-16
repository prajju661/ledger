'use client'

import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import type { AccentColor } from '@/types'

interface WidgetCardProps {
  title: string
  description: string
  icon: React.ReactNode
  accent?: AccentColor
}

export function WidgetCard({ title, description, icon, accent = 'none' }: WidgetCardProps) {
  return (
    <GlassCard
      accent={accent}
      className="p-6 h-full flex flex-col justify-between select-none relative overflow-hidden group border border-white/[0.08] hover:border-white/[0.15] min-h-[180px]"
    >
      <div>
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 rounded-xl bg-white/[0.04] text-text-secondary group-hover:text-text-primary group-hover:bg-white/[0.08] transition-all duration-300">
            {icon}
          </div>
          <Badge
            variant="default"
            className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border-white/[0.08] text-text-muted"
          >
            Coming Soon
          </Badge>
        </div>
        <h4 className="text-lg font-bold text-text-primary mb-2 group-hover:text-white transition-colors">
          {title}
        </h4>
        <p className="text-sm text-text-secondary leading-relaxed">
          {description}
        </p>
      </div>
      <div className="mt-4 flex items-center justify-end">
        <span className="text-xs text-accent-glow opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          Learn more →
        </span>
      </div>
    </GlassCard>
  )
}
