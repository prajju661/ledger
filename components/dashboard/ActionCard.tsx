'use client'

import { motion } from 'framer-motion'
import {
  BookOpen, GraduationCap, Bot, PlusCircle, CalendarDays,
  CheckSquare, Target, Home, ShoppingBag, Utensils,
  Heart, Pill, AlertTriangle, HelpCircle,
} from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import type { AccentColor } from '@/types'

// ── Icon registry (only icons used in quickActionsConfig) ─────────────────────

const ICON_MAP: Record<string, React.ElementType> = {
  BookOpen,
  GraduationCap,
  Bot,
  PlusCircle,
  CalendarDays,
  CheckSquare,
  Target,
  Home,
  ShoppingBag,
  Utensils,
  Heart,
  Pill,
  AlertTriangle,
}

// ── Accent colour → Tailwind class mappings ───────────────────────────────────

const ACCENT_ICON_CLASS: Record<string, string> = {
  emerald: 'text-success bg-success/10 border-success/20',
  cyan:    'text-info    bg-info/10    border-info/20',
  indigo:  'text-accent-primary bg-accent-primary/10 border-accent-primary/20',
  amber:   'text-warning bg-warning/10 border-warning/20',
  none:    'text-text-secondary bg-white/[0.04] border-white/[0.08]',
}

// ── Props ─────────────────────────────────────────────────────────────────────

interface ActionCardProps {
  id: string
  title: string
  description: string
  icon: string
  accent?: AccentColor
  isAI?: boolean
  onClick: () => void
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ActionCard({
  id,
  title,
  description,
  icon,
  accent = 'none',
  isAI = false,
  onClick,
}: ActionCardProps) {
  const Icon = ICON_MAP[icon] ?? HelpCircle
  const iconClass = ACCENT_ICON_CLASS[accent] ?? ACCENT_ICON_CLASS.none

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick()
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={title}
      id={`quick-action-${id}`}
      className="cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60 rounded-2xl"
    >
      <GlassCard
        accent={accent}
        className="p-5 h-full flex flex-col items-start border border-white/[0.08] hover:border-white/[0.15] transition-all bg-white/[0.01]"
      >
        {/* Icon badge */}
        <div className={`p-2.5 rounded-xl mb-4 border ${iconClass}`}>
          <Icon size={20} />
        </div>

        {/* Title row */}
        <div className="flex items-center gap-2 mb-1 w-full">
          <h3 className="text-sm font-bold text-text-primary leading-tight flex-1">
            {title}
          </h3>
          {isAI && (
            <span className="shrink-0 text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-full bg-accent-primary/10 text-accent-glow border border-accent-primary/20">
              AI
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-text-secondary leading-relaxed">
          {description}
        </p>
      </GlassCard>
    </motion.div>
  )
}
