'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, Calendar, HelpCircle, AlertCircle, ChefHat, CheckCircle2, Circle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { MealModal } from './MealModal'
import { useMealPlans } from '@/hooks/useMealPlans'
import type { MealPlan } from '@/types'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack'] as const

export function MealPlannerWidget() {
  const { meals, loading, addMeal, updateMeal, deleteMeal } = useMealPlans(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMeal, setEditingMeal] = useState<MealPlan | null>(null)
  const [activeTab, setActiveTab] = useState<'today' | 'weekly' | 'upcoming'>('today')
  const [selectedDayTab, setSelectedDayTab] = useState<typeof DAYS[number]>('Monday')

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[360px]">
        <div className="animate-pulse space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-6 bg-white/10 rounded w-[45%]" />
            <div className="h-8 bg-white/10 rounded w-[25%]" />
          </div>
          <div className="h-40 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  // Find today's day of week
  const todayDay = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date()) as typeof DAYS[number]

  // Helpers to sort meals in natural daily order (breakfast -> lunch -> dinner -> snack)
  const sortMeals = (mealList: MealPlan[]) => {
    return [...mealList].sort((a, b) => {
      const idxA = MEAL_ORDER.indexOf(a.meal_type)
      const idxB = MEAL_ORDER.indexOf(b.meal_type)
      return idxA - idxB
    })
  }

  // Today's meals
  const todayMeals = sortMeals(meals.filter((m) => m.day === todayDay))

  // Upcoming meals (later than today in day order, or today's incomplete ones)
  const todayIdx = DAYS.indexOf(DAYS.includes(todayDay) ? todayDay : 'Monday')
  
  const upcomingMeals = meals
    .filter((m) => {
      const mealDayIdx = DAYS.indexOf(m.day)
      if (mealDayIdx > todayIdx) return true
      if (mealDayIdx === todayIdx && m.status === 'planned') return true
      return false
    })
    .sort((a, b) => {
      const dayA = DAYS.indexOf(a.day)
      const dayB = DAYS.indexOf(b.day)
      if (dayA !== dayB) return dayA - dayB
      return MEAL_ORDER.indexOf(a.meal_type) - MEAL_ORDER.indexOf(b.meal_type)
    })

  // Selected day meals for weekly view
  const selectedDayMeals = sortMeals(meals.filter((m) => m.day === selectedDayTab))

  const handleEdit = (meal: MealPlan) => {
    setEditingMeal(meal)
    setModalOpen(true)
  }

  const handleAddClick = () => {
    setEditingMeal(null)
    setModalOpen(true)
  }

  const handleSave = async (data: {
    title: string
    description?: string | null
    day: typeof DAYS[number]
    meal_type: typeof MEAL_ORDER[number]
    status?: 'planned' | 'completed'
  }) => {
    if (editingMeal) {
      return await updateMeal(editingMeal.id, data)
    } else {
      return await addMeal(data)
    }
  }

  const toggleStatus = async (meal: MealPlan) => {
    const nextStatus = meal.status === 'completed' ? 'planned' : 'completed'
    await updateMeal(meal.id, { status: nextStatus })
  }

  const mealTypeEmoji = (type: string) => {
    if (type === 'breakfast') return '🍳'
    if (type === 'lunch') return '🥪'
    if (type === 'dinner') return '🍽️'
    return '🍎'
  }

  const getFilteredMeals = () => {
    if (activeTab === 'today') return todayMeals
    if (activeTab === 'weekly') return selectedDayMeals
    return upcomingMeals
  }

  const filteredMeals = getFilteredMeals()

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px] glow-amber">
      <div className="w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              🍳 Weekly Meal Planner
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Organize weekly recipes & ingredients
            </p>
          </div>
          <Button
            onClick={handleAddClick}
            size="sm"
            className="rounded-xl flex items-center gap-1 text-[11px] font-bold tracking-wide py-1.5 px-3 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20"
          >
            <Plus size={14} /> Add Meal
          </Button>
        </div>

        {/* Tab Controls */}
        <div className="flex gap-1.5 border-b border-white/5 pb-2 mb-4">
          <button
            onClick={() => setActiveTab('today')}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              activeTab === 'today'
                ? 'bg-white/10 text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Today ({todayMeals.length})
          </button>
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              activeTab === 'upcoming'
                ? 'bg-white/10 text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Upcoming ({upcomingMeals.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('weekly')
              setSelectedDayTab(DAYS.includes(todayDay) ? todayDay : 'Monday')
            }}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              activeTab === 'weekly'
                ? 'bg-white/10 text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Weekly Plan
          </button>
        </div>

        {/* Selected Day Sub-Tab (Only for Weekly view) */}
        {activeTab === 'weekly' && (
          <div className="flex gap-1 overflow-x-auto pb-3 mb-3 custom-scrollbar">
            {DAYS.map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDayTab(d)}
                className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase shrink-0 transition-colors ${
                  selectedDayTab === d
                    ? 'bg-amber-400/20 border border-amber-400/30 text-amber-300'
                    : 'bg-white/[0.02] border border-white/[0.04] text-text-secondary hover:text-text-primary'
                }`}
              >
                {d.slice(0, 3)}
              </button>
            ))}
          </div>
        )}

        {/* Meals list */}
        {filteredMeals.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <ChefHat size={32} className="text-text-muted mb-2 animate-bounce" />
            <p className="text-sm font-semibold text-text-secondary">No meals planned.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[200px]">
              {activeTab === 'today'
                ? 'Nothing scheduled for today.'
                : activeTab === 'weekly'
                ? `No meals planned for ${selectedDayTab}.`
                : 'Tap the button above to plan your next meal!'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[170px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredMeals.map((meal) => {
              const isComp = meal.status === 'completed'
              return (
                <div
                  key={meal.id}
                  className={`flex items-start justify-between p-3 rounded-xl border transition-all duration-300 ${
                    isComp
                      ? 'bg-emerald-500/5 border-emerald-500/10 opacity-70'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="flex items-start gap-2.5 max-w-[70%]">
                    <button
                      onClick={() => toggleStatus(meal)}
                      className="mt-0.5 text-text-secondary hover:text-emerald-400 transition-colors shrink-0"
                    >
                      {isComp ? (
                        <CheckCircle2 size={16} className="text-emerald-400" />
                      ) : (
                        <Circle size={16} className="text-text-muted" />
                      )}
                    </button>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                          {mealTypeEmoji(meal.meal_type)} {meal.meal_type}
                        </span>
                        {activeTab !== 'today' && activeTab !== 'weekly' && (
                          <span className="text-[8px] font-bold px-1.5 py-0.2 uppercase rounded border border-white/10 text-text-secondary">
                            {meal.day}
                          </span>
                        )}
                      </div>
                      <h4
                        className={`text-xs font-bold mt-1 text-text-primary truncate ${
                          isComp ? 'line-through text-text-muted' : ''
                        }`}
                      >
                        {meal.title}
                      </h4>
                      {meal.description && (
                        <p className="text-[10px] text-text-secondary truncate mt-0.5">
                          {meal.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleEdit(meal)}
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-all duration-200"
                      title="Edit"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={() => deleteMeal(meal.id)}
                      className="p-1.5 rounded-lg bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all duration-200"
                      title="Delete"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <MealModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        meal={editingMeal}
      />
    </GlassCard>
  )
}
