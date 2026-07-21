'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, Calendar, AlertCircle, CheckCircle2, Circle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { HomeworkModal } from './HomeworkModal'
import type { ChildHomework } from '@/types'
import { format, isToday, parseISO } from 'date-fns'

interface HomeworkTrackerWidgetProps {
  homework: ChildHomework[]
  loading: boolean
  addHomework: (data: {
    subject: string
    title: string
    description?: string | null
    due_date: string
    priority: 'low' | 'medium' | 'high'
  }) => Promise<boolean>
  updateHomework: (id: string, updates: Partial<ChildHomework>) => Promise<boolean>
  deleteHomework: (id: string) => Promise<boolean>
}

export function HomeworkTrackerWidget({
  homework,
  loading,
  addHomework,
  updateHomework,
  deleteHomework,
}: HomeworkTrackerWidgetProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingHomework, setEditingHomework] = useState<ChildHomework | null>(null)

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[300px]">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-white/10 rounded w-[40%]" />
          <div className="h-4 bg-white/10 rounded w-[70%]" />
          <div className="h-20 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  const completed = homework.filter((h) => h.status === 'completed')
  const pending = homework.filter((h) => h.status === 'pending')
  const totalCount = homework.length
  
  const todayHomework = pending.filter((h) => isToday(parseISO(h.due_date)))
  const completionPercentage = totalCount > 0 ? Math.round((completed.length / totalCount) * 100) : 0

  const handleEdit = (hw: ChildHomework) => {
    setEditingHomework(hw)
    setModalOpen(true)
  }

  const handleAddClick = () => {
    setEditingHomework(null)
    setModalOpen(true)
  }

  const handleSave = async (data: {
    subject: string
    title: string
    description?: string | null
    due_date: string
    priority: 'low' | 'medium' | 'high'
  }) => {
    if (editingHomework) {
      return await updateHomework(editingHomework.id, data)
    } else {
      return await addHomework(data)
    }
  }

  const toggleStatus = async (hw: ChildHomework) => {
    const nextStatus = hw.status === 'completed' ? 'pending' : 'completed'
    await updateHomework(hw.id, { status: nextStatus })
  }

  const priorityColor = (p: string) => {
    if (p === 'high') return 'text-error bg-error/10 border-error/20'
    if (p === 'medium') return 'text-warning bg-warning/10 border-warning/20'
    return 'text-success bg-success/10 border-success/20'
  }

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px]">
      <div className="w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              📝 Homework Tracker
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Organize your classes and assignments
            </p>
          </div>
          <Button
            onClick={handleAddClick}
            size="sm"
            className="rounded-xl flex items-center gap-1 text-[11px] font-bold tracking-wide py-1.5 px-3 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20"
          >
            <Plus size={14} /> Add Homework
          </Button>
        </div>

        {/* Stats Summary Bar */}
        {totalCount > 0 && (
          <div className="grid grid-cols-4 gap-2 mb-5">
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Total</span>
              <span className="text-sm font-bold text-text-primary">{totalCount}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Today</span>
              <span className="text-sm font-bold text-amber-400">{todayHomework.length}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Pending</span>
              <span className="text-sm font-bold text-indigo-400">{pending.length}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Done</span>
              <span className="text-sm font-bold text-emerald-400">{completionPercentage}%</span>
            </div>
          </div>
        )}

        {/* Homework list */}
        {totalCount === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <AlertCircle size={32} className="text-text-muted mb-2 animate-bounce" />
            <p className="text-sm font-semibold text-text-secondary">No homework added yet.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[200px]">
              Tap the button above to log your first school task!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
            {homework.map((hw) => {
              const isComp = hw.status === 'completed'
              return (
                <div
                  key={hw.id}
                  className={`flex items-start justify-between p-3 rounded-xl border transition-all duration-300 ${
                    isComp
                      ? 'bg-emerald-500/5 border-emerald-500/10 opacity-70'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="flex items-start gap-2.5 max-w-[70%]">
                    <button
                      onClick={() => toggleStatus(hw)}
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
                        <span
                          className={`text-[9px] px-1.5 py-0.5 font-bold uppercase rounded border ${priorityColor(
                            hw.priority
                          )}`}
                        >
                          {hw.priority}
                        </span>
                        <span className="text-[10px] font-bold text-accent-glow uppercase tracking-wider">
                          {hw.subject}
                        </span>
                      </div>
                      <h4
                        className={`text-xs font-bold mt-1 text-text-primary truncate ${
                          isComp ? 'line-through text-text-muted' : ''
                        }`}
                      >
                        {hw.title}
                      </h4>
                      {hw.description && (
                        <p className="text-[10px] text-text-secondary truncate mt-0.5">
                          {hw.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1 text-[9px] text-text-muted mt-1.5">
                        <Calendar size={10} />
                        <span>Due: {format(parseISO(hw.due_date), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleEdit(hw)}
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-all duration-200"
                      title="Edit"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={() => deleteHomework(hw.id)}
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

      <HomeworkModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        homework={editingHomework}
      />
    </GlassCard>
  )
}
