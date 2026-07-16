'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Bot, RefreshCw, AlertCircle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { scaleIn } from '@/lib/animations'

interface AISummaryCardProps {
  userName: string
  pendingRoutines: number
  activitiesThisMonth: number
}

export function AISummaryCard({
  userName,
}: AISummaryCardProps) {
  const [summary, setSummary] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const getGreetingTime = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good Morning'
    if (h < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  const fetchSummary = async (forceRefresh = false) => {
    setLoading(true)
    setError(null)
    try {
      // Check session storage first if not forcing refresh
      if (!forceRefresh) {
        const cached = sessionStorage.getItem('lifeledger_ai_summary')
        if (cached) {
          setSummary(cached)
          setLoading(false)
          return
        }
      }

      const res = await fetch('/api/profile?summary=true')
      const json = await res.json()

      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to generate summary.')
      }

      const generatedSummary = json.data?.summary ?? "Let's make today productive and organized."
      setSummary(generatedSummary)
      sessionStorage.setItem('lifeledger_ai_summary', generatedSummary)
    } catch (err: unknown) {
      console.error(err)
      const message = err instanceof Error ? err.message : 'AI service is temporarily offline. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void (async () => { await fetchSummary() })()
  }, [])

  return (
    <motion.div variants={scaleIn} initial="hidden" animate="visible" className="w-full">
      <GlassCard
        accent="indigo"
        className="p-6 relative overflow-hidden border border-white/[0.08] hover:border-white/[0.15] transition-all bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[140px]"
      >
        <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-accent-primary/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start gap-4 flex-1 min-w-0 w-full">
            <div className="p-3 rounded-2xl bg-accent-primary/10 border border-accent-primary/20 text-accent-glow shrink-0 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <Bot size={28} className={loading ? 'animate-pulse' : 'animate-float'} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles size={14} className="text-accent-glow animate-pulse-slow" />
                <span className="text-[10px] font-bold tracking-wider text-accent-glow uppercase">AI Daily Assistant</span>
              </div>

              <h2 className="text-lg md:text-xl font-bold text-text-primary mb-2">
                {getGreetingTime()}, {userName}!
              </h2>

              <AnimatePresence mode="wait">
                {loading ? (
                  // Loading skeleton
                  <motion.div
                    key="skeleton"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-2 animate-pulse py-1 max-w-2xl w-full"
                  >
                    <div className="h-4 bg-white/10 rounded-full w-[90%]" />
                    <div className="h-4 bg-white/10 rounded-full w-[75%]" />
                  </motion.div>
                ) : error ? (
                  // Error Fallback
                  <motion.div
                    key="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 text-xs md:text-sm text-error/90 py-1"
                  >
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                ) : (
                  // AI Summary
                  <motion.p
                    key="content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs md:text-sm text-text-secondary leading-relaxed max-w-2xl"
                  >
                    {summary}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05, rotate: 15 }}
            whileTap={{ scale: 0.95 }}
            disabled={loading}
            onClick={() => fetchSummary(true)}
            className="flex items-center justify-center p-3 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] hover:border-white/[0.15] text-text-secondary hover:text-text-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0 self-end md:self-auto cursor-pointer"
            aria-label="Refresh summary"
            title="Refresh summary"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </motion.button>
        </div>
      </GlassCard>
    </motion.div>
  )
}
