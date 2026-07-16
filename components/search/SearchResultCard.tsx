'use client'

import { MapPin, Repeat, Target, ClipboardList, HelpCircle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { formatDistanceToNow, parseISO } from 'date-fns'

interface SearchResult {
  id: string
  type: 'item' | 'routine' | 'goal' | 'log'
  title: string
  subtitle?: string
  description?: string | null
  date?: string
  accent: 'amber' | 'cyan' | 'indigo' | 'emerald'
}

interface SearchResultCardProps {
  result: SearchResult
}

export function SearchResultCard({ result }: SearchResultCardProps) {
  const getIcon = () => {
    switch (result.type) {
      case 'item':
        return <MapPin size={18} className="text-warning" />
      case 'routine':
        return <Repeat size={18} className="text-info" />
      case 'goal':
        return <Target size={18} className="text-accent-glow" />
      case 'log':
        return <ClipboardList size={18} className="text-success" />
      default:
        return <HelpCircle size={18} />
    }
  }

  const getBadgeText = () => {
    switch (result.type) {
      case 'item': return 'Item'
      case 'routine': return 'Routine'
      case 'goal': return 'Goal'
      case 'log': return 'Log'
      default: return 'Result'
    }
  }

  const badgeColorClass = {
    item: 'bg-warning/10 text-warning border-warning/20',
    routine: 'bg-info/10 text-info border-info/20',
    goal: 'bg-accent-primary/10 text-accent-glow border-accent-primary/20',
    log: 'bg-success/10 text-success border-success/20',
  }[result.type]

  const dateText = result.date
    ? formatDistanceToNow(parseISO(result.date), { addSuffix: true })
    : null

  return (
    <GlassCard
      accent={result.accent}
      className="p-4 flex items-start gap-4 border border-white/[0.08] hover:border-white/[0.15] bg-white/[0.01]"
    >
      <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] shrink-0">
        {getIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5">
          <span className={`text-[9px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-full border ${badgeColorClass}`}>
            {getBadgeText()}
          </span>
          {dateText && (
            <span className="text-[10px] text-text-muted">
              {dateText}
            </span>
          )}
        </div>
        <h4 className="text-sm font-bold text-text-primary mb-1">
          {result.title}
        </h4>
        {result.subtitle && (
          <p className="text-xs text-text-secondary font-medium mb-1.5">
            {result.subtitle}
          </p>
        )}
        {result.description && (
          <p className="text-xs text-text-muted leading-relaxed line-clamp-2">
            {result.description}
          </p>
        )}
      </div>
    </GlassCard>
  )
}
