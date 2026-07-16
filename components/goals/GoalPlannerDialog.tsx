'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, AlertCircle, ArrowLeft, Target } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { GoalPlanCard } from './GoalPlanCard'

import toast from 'react-hot-toast'
import { format, addDays } from 'date-fns'
import type { GoalPlan, UserType } from '@/types'

// ── Constants ─────────────────────────────────────────────────────────────────

const CATEGORIES = [
  'Health & Fitness',
  'Career & Work',
  'Learning & Education',
  'Household & Family',
  'Finance & Savings',
  'Relationships',
  'Personal Growth',
  'Other',
]

// ── Props ─────────────────────────────────────────────────────────────────────

interface GoalPlannerDialogProps {
  isOpen: boolean
  onClose: () => void
  userType?: UserType | null
}

type Step = 'input' | 'result'

// ── Component ─────────────────────────────────────────────────────────────────

export function GoalPlannerDialog({ isOpen, onClose, userType }: GoalPlannerDialogProps) {
  const [step,     setStep]     = useState<Step>('input')
  const [goalText, setGoalText] = useState('')
  const [category, setCategory] = useState('')
  const [plan,     setPlan]     = useState<GoalPlan | null>(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)
  const [saving,   setSaving]   = useState(false)

  const resolvedType: UserType = userType ?? 'professional'

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleClose = () => {
    onClose()
    // Reset state after close animation
    setTimeout(() => {
      setStep('input')
      setGoalText('')
      setCategory('')
      setPlan(null)
      setError(null)
    }, 300)
  }

  const handleGenerate = async () => {
    if (!goalText.trim()) {
      setError('Please describe your goal first.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/goals?plan=true', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalText: goalText.trim(), category, userType: resolvedType })
      })
      const json = await res.json() as { data?: { plan: GoalPlan }; error?: string }
      
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to generate plan.')
      }

      if (json.data?.plan) {
        setPlan(json.data.plan)
        setStep('result')
      } else {
        throw new Error('AI returned an empty plan. Please try again.')
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to generate plan. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveGoal = async () => {
    if (!plan) return
    setSaving(true)
    try {
      const res = await fetch('/api/goals', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ title: goalText.trim(), description: plan.summary }),
      })
      const json = await res.json() as { error?: string }
      if (!res.ok) throw new Error(json.error ?? 'Failed to save goal.')
      toast.success('Goal saved successfully!')
      handleClose()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Could not save goal.')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveRoutines = async () => {
    if (!plan?.suggestedRoutines.length) return
    setSaving(true)
    let saved = 0
    const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd')

    for (const routine of plan.suggestedRoutines) {
      try {
        const res = await fetch('/api/routines', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({
            title:    routine.title,
            frequency: routine.frequency,
            next_due:  tomorrow,
            notes:     routine.notes ?? `Created from goal: ${goalText.trim()}`,
          }),
        })
        if (res.ok) saved++
      } catch {
        // continue saving others even if one fails
      }
    }

    setSaving(false)
    if (saved > 0) {
      toast.success(`${saved} routine${saved > 1 ? 's' : ''} saved!`)
      handleClose()
    } else {
      toast.error('Could not save routines. Please try again.')
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={step === 'input' ? 'AI Goal Planner' : 'Your Goal Plan'}
      description={
        step === 'input'
          ? 'Describe your goal and let AI build a personalised plan for you.'
          : 'Review your plan below. Save what you need.'
      }
      maxWidth="max-w-2xl"
    >
      <AnimatePresence mode="wait">
        {/* ── Step 1: Input ────────────────────────────────────────────── */}
        {step === 'input' && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-4"
          >
            {/* Goal textarea */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                What is your goal?
              </label>
              <textarea
                id="goal-input"
                value={goalText}
                onChange={(e) => { setGoalText(e.target.value); setError(null) }}
                placeholder="e.g. I want to wake up at 6 AM every day…"
                rows={4}
                className="w-full rounded-xl bg-white/[0.04] border border-white/[0.10] px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-primary/40 resize-none transition-colors"
              />
            </div>

            {/* Category selector */}
            <div>
              <label className="block text-xs font-semibold text-text-secondary mb-1.5">
                Category <span className="text-text-muted font-normal">(optional)</span>
              </label>
              <select
                id="goal-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl bg-white/[0.04] border border-white/[0.10] px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/40 transition-colors appearance-none cursor-pointer"
              >
                <option value="">Select a category…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 text-xs text-error/90 px-1">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                id="generate-plan-btn"
                variant="primary"
                onClick={handleGenerate}
                disabled={loading || !goalText.trim()}
                className="flex-1 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    Generate Plan
                  </>
                )}
              </Button>
              <Button id="cancel-goal-btn" variant="ghost" onClick={handleClose}>
                Cancel
              </Button>
            </div>

            {/* Loading skeleton */}
            {loading && (
              <div className="space-y-2 pt-2 animate-pulse">
                <div className="h-3 bg-white/10 rounded-full w-full" />
                <div className="h-3 bg-white/10 rounded-full w-4/5" />
                <div className="h-3 bg-white/10 rounded-full w-3/5" />
              </div>
            )}
          </motion.div>
        )}

        {/* ── Step 2: Result ────────────────────────────────────────────── */}
        {step === 'result' && plan && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-5"
          >
            {/* Goal label */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.08]">
              <Target size={14} className="text-accent-glow shrink-0" />
              <p className="text-xs text-text-secondary leading-relaxed line-clamp-2">
                <span className="font-semibold text-text-primary">Goal: </span>
                {goalText}
              </p>
            </div>

            {/* Plan card */}
            <GoalPlanCard plan={plan} />

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/[0.06]">
              <Button
                id="save-goal-btn"
                variant="primary"
                onClick={handleSaveGoal}
                disabled={saving}
                className="flex items-center gap-2"
              >
                {saving ? <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> : null}
                Save Goal
              </Button>

              {plan.suggestedRoutines.length > 0 && (
                <Button
                  id="save-routines-btn"
                  variant="ghost"
                  onClick={handleSaveRoutines}
                  disabled={saving}
                  className="flex items-center gap-2 border border-white/[0.10]"
                >
                  Save Routines ({plan.suggestedRoutines.length})
                </Button>
              )}

              <button
                id="back-to-input-btn"
                onClick={() => setStep('input')}
                className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-text-primary transition-colors cursor-pointer ml-auto"
              >
                <ArrowLeft size={14} />
                Edit Goal
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  )
}
