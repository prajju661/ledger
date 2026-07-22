'use client'

import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { MealPlan } from '@/types'

interface MealModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    title: string
    description?: string | null
    day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
    meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
    status?: 'planned' | 'completed'
  }) => Promise<boolean>
  meal?: MealPlan | null
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
const MEAL_TYPES = [
  { value: 'breakfast', label: '🍳 Breakfast' },
  { value: 'lunch', label: '🥪 Lunch' },
  { value: 'dinner', label: '🍽️ Dinner' },
  { value: 'snack', label: '🍎 Snack' },
] as const

export function MealModal({ isOpen, onClose, onSave, meal }: MealModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [day, setDay] = useState<typeof DAYS[number]>('Monday')
  const [mealType, setMealType] = useState<typeof MEAL_TYPES[number]['value']>('breakfast')
  const [status, setStatus] = useState<'planned' | 'completed'>('planned')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      if (meal) {
        setTitle(meal.title)
        setDescription(meal.description || '')
        setDay(meal.day)
        setMealType(meal.meal_type)
        setStatus(meal.status)
      } else {
        setTitle('')
        setDescription('')
        // Default day to today's day of week
        const todayDay = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date()) as typeof DAYS[number]
        setDay(DAYS.includes(todayDay) ? todayDay : 'Monday')
        setMealType('breakfast')
        setStatus('planned')
      }
    }, 0)
    return () => clearTimeout(t)
  }, [meal, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !day || !mealType) return

    setSubmitting(true)
    const success = await onSave({
      title: title.trim(),
      description: description.trim() || null,
      day,
      meal_type: mealType,
      status,
    })
    setSubmitting(false)
    if (success) {
      onClose()
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={meal ? '✏️ Edit Meal Plan' : '🍳 Plan Meal'}
      description={meal ? 'Update planned meal details.' : 'Schedule a new meal for the week.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Meal Title / Dish Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Garlic Herb Chicken, Avocado Toast"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Ingredients / Notes (Optional)
          </label>
          <textarea
            placeholder="Ingredients checklist, side dishes, or cooking notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Day of the Week
            </label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value as typeof DAYS[number])}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            >
              {DAYS.map((d) => (
                <option key={d} value={d} className="bg-bg-surface text-text-primary">
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Meal Type
            </label>
            <select
              value={mealType}
              onChange={(e) => setMealType(e.target.value as typeof MEAL_TYPES[number]['value'])}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            >
              {MEAL_TYPES.map((type) => (
                <option key={type.value} value={type.value} className="bg-bg-surface text-text-primary">
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {meal && (
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'planned' | 'completed')}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            >
              <option value="planned" className="bg-bg-surface text-text-primary">⏳ Planned</option>
              <option value="completed" className="bg-bg-surface text-text-primary">✅ Completed</option>
            </select>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Meal'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
