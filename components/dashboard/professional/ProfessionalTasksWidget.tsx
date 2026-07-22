'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, Calendar, AlertCircle, CheckCircle2, Circle, PlayCircle, Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { TaskModal } from './TaskModal'
import { useProfessionalTasks } from '@/hooks/useProfessionalTasks'
import type { ProfessionalTask } from '@/types'
import { format, isToday, parseISO, isBefore, isAfter, startOfDay } from 'date-fns'

export function ProfessionalTasksWidget() {
  const { tasks, loading, addTask, updateTask, deleteTask } = useProfessionalTasks(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<ProfessionalTask | null>(null)
  const [activeTab, setActiveTab] = useState<'today' | 'overdue' | 'upcoming'>('today')

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[360px]">
        <div className="animate-pulse space-y-4">
          <div className="flex justify-between items-center">
            <div className="h-6 bg-white/10 rounded w-[45%]" />
            <div className="h-8 bg-white/10 rounded w-[25%]" />
          </div>
          <div className="grid grid-cols-4 gap-2">
            <div className="h-10 bg-white/5 rounded" />
            <div className="h-10 bg-white/5 rounded" />
            <div className="h-10 bg-white/5 rounded" />
            <div className="h-10 bg-white/5 rounded" />
          </div>
          <div className="h-40 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  const completed = tasks.filter((t) => t.status === 'completed')
  const totalCount = tasks.length
  const completionPercentage = totalCount > 0 ? Math.round((completed.length / totalCount) * 100) : 0

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  
  const todayTasks = tasks.filter((t) => t.due_date === todayStr)
  const overdueTasks = tasks.filter((t) => t.status !== 'completed' && t.due_date < todayStr)
  const upcomingTasks = tasks.filter((t) => t.status !== 'completed' && t.due_date > todayStr)

  const handleEdit = (task: ProfessionalTask) => {
    setEditingTask(task)
    setModalOpen(true)
  }

  const handleAddClick = () => {
    setEditingTask(null)
    setModalOpen(true)
  }

  const handleSave = async (data: {
    title: string
    description?: string | null
    priority: 'low' | 'medium' | 'high'
    due_date: string
    status?: 'pending' | 'in_progress' | 'completed'
  }) => {
    if (editingTask) {
      return await updateTask(editingTask.id, data)
    } else {
      return await addTask(data)
    }
  }

  const toggleStatus = async (task: ProfessionalTask) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed'
    await updateTask(task.id, { status: nextStatus })
  }

  const priorityColor = (p: string) => {
    if (p === 'high') return 'text-error bg-error/10 border-error/20'
    if (p === 'medium') return 'text-warning bg-warning/10 border-warning/20'
    return 'text-success bg-success/10 border-success/20'
  }

  const getStatusIcon = (status: string) => {
    if (status === 'completed') return <CheckCircle2 size={16} className="text-emerald-400" />
    if (status === 'in_progress') return <PlayCircle size={16} className="text-amber-400" />
    return <Circle size={16} className="text-text-muted" />
  }

  const getFilteredTasks = () => {
    if (activeTab === 'today') return todayTasks
    if (activeTab === 'overdue') return overdueTasks
    return upcomingTasks
  }

  const filteredTasks = getFilteredTasks()

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px] glow-indigo">
      <div className="w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              💼 Work Tasks
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Manage milestones & action items
            </p>
          </div>
          <Button
            onClick={handleAddClick}
            size="sm"
            className="rounded-xl flex items-center gap-1 text-[11px] font-bold tracking-wide py-1.5 px-3 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20"
          >
            <Plus size={14} /> Add Work Task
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
              <span className="text-[8px] font-bold text-text-muted block uppercase font-medium">Overdue</span>
              <span className={`text-sm font-bold ${overdueTasks.length > 0 ? 'text-red-400' : 'text-text-secondary'}`}>
                {overdueTasks.length}
              </span>
            </div>
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Today</span>
              <span className="text-sm font-bold text-indigo-400">{todayTasks.length}</span>
            </div>
            <div className="bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl text-center">
              <span className="text-[8px] font-bold text-text-muted block uppercase">Progress</span>
              <span className="text-sm font-bold text-emerald-400">{completionPercentage}%</span>
            </div>
          </div>
        )}

        {/* Tab Selection */}
        <div className="flex gap-1.5 border-b border-white/5 pb-2 mb-4">
          <button
            onClick={() => setActiveTab('today')}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              activeTab === 'today'
                ? 'bg-white/10 text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Today ({todayTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('overdue')}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              activeTab === 'overdue'
                ? 'bg-red-500/10 text-red-400'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Overdue ({overdueTasks.length})
          </button>
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-colors ${
              activeTab === 'upcoming'
                ? 'bg-white/10 text-text-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Upcoming ({upcomingTasks.length})
          </button>
        </div>

        {/* Task list */}
        {filteredTasks.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <AlertCircle size={32} className="text-text-muted mb-2" />
            <p className="text-sm font-semibold text-text-secondary">No tasks yet.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[220px]">
              {activeTab === 'today'
                ? 'No tasks due today. Keep it up!'
                : activeTab === 'overdue'
                ? 'All clear! No overdue tasks.'
                : 'Tap the button above to log your first work task!'}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar">
            {filteredTasks.map((task) => {
              const isComp = task.status === 'completed'
              return (
                <div
                  key={task.id}
                  className={`flex items-start justify-between p-3 rounded-xl border transition-all duration-300 ${
                    isComp
                      ? 'bg-emerald-500/5 border-emerald-500/10 opacity-70'
                      : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.04] hover:border-white/[0.12]'
                  }`}
                >
                  <div className="flex items-start gap-2.5 max-w-[70%]">
                    <button
                      onClick={() => toggleStatus(task)}
                      className="mt-0.5 text-text-secondary hover:text-emerald-400 transition-colors shrink-0"
                    >
                      {getStatusIcon(task.status)}
                    </button>
                    <div className="truncate">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-[9px] px-1.5 py-0.5 font-bold uppercase rounded border ${priorityColor(
                            task.priority
                          )}`}
                        >
                          {task.priority}
                        </span>
                        {task.status === 'in_progress' && (
                          <span className="text-[9px] px-1.5 py-0.5 font-bold uppercase rounded border text-amber-400 bg-amber-400/10 border-amber-400/20">
                            Active
                          </span>
                        )}
                      </div>
                      <h4
                        className={`text-xs font-bold mt-1 text-text-primary truncate ${
                          isComp ? 'line-through text-text-muted' : ''
                        }`}
                      >
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className="text-[10px] text-text-secondary truncate mt-0.5">
                          {task.description}
                        </p>
                      )}
                      <div className="flex items-center gap-1 text-[9px] text-text-muted mt-1.5">
                        <Calendar size={10} />
                        <span>Due: {format(parseISO(task.due_date), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleEdit(task)}
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-all duration-200"
                      title="Edit"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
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

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        task={editingTask}
      />
    </GlassCard>
  )
}
