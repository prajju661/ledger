'use client'

import { GlassCard } from '@/components/ui/GlassCard'
import type { AccentColor } from '@/types'

export interface InsightCardProps {
  title: string
  description: string
  icon: React.ReactNode
  accent?: AccentColor
  children?: React.ReactNode
}

export function InsightCard({ title, description, icon, accent = 'none', children }: InsightCardProps) {
  return (
    <GlassCard
      accent={accent}
      className="p-5 h-full flex flex-col justify-between border border-white/[0.08] hover:border-white/[0.15] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 transition-all select-none min-h-[220px]"
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="p-2.5 rounded-xl bg-white/[0.04] text-text-secondary">
            {icon}
          </div>
        </div>
        <h4 className="text-sm font-bold text-text-primary mb-1">
          {title}
        </h4>
        <p className="text-xs text-text-secondary leading-relaxed mb-4 italic">
          &ldquo;{description}&rdquo;
        </p>
        {children}
      </div>
    </GlassCard>
  )
}
