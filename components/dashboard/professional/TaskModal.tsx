'use client'

import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { ProfessionalTask } from '@/types'

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    title: string
    description?: string | null
    priority: 'low' | 'medium' | 'high'
    due_date: string
    status?: 'pending' | 'in_progress' | 'completed'
  }) => Promise<boolean>
  task?: ProfessionalTask | null
}

export function TaskModal({ isOpen, onClose, onSave, task }: TaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [status, setStatus] = useState<'pending' | 'in_progress' | 'completed'>('pending')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      if (task) {
        setTitle(task.title)
        setDescription(task.description || '')
        setDueDate(task.due_date)
        setPriority(task.priority)
        setStatus(task.status)
      } else {
        setTitle('')
        setDescription('')
        setDueDate(new Date().toISOString().split('T')[0])
        setPriority('medium')
        setStatus('pending')
      }
    }, 0)
    return () => clearTimeout(t)
  }, [task, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !dueDate) return

    setSubmitting(true)
    const success = await onSave({
      title: title.trim(),
      description: description.trim() || null,
      due_date: dueDate,
      priority,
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
      title={task ? '✏️ Edit Work Task' : '💼 Add Work Task'}
      description={task ? 'Update your work task details.' : 'Add a new work task to track details, status, and deadlines.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Task Title
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Prepare Quarter Slide Deck, Review PRs"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Description (Optional)
          </label>
          <textarea
            placeholder="Add scope, links, or specific requirements..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Due Date
            </label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            >
              <option value="low" className="bg-bg-surface text-text-primary">🟢 Low</option>
              <option value="medium" className="bg-bg-surface text-text-primary">🟡 Medium</option>
              <option value="high" className="bg-bg-surface text-text-primary">🔴 High</option>
            </select>
          </div>
        </div>

        {task && (
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'pending' | 'in_progress' | 'completed')}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            >
              <option value="pending" className="bg-bg-surface text-text-primary">⏳ Pending</option>
              <option value="in_progress" className="bg-bg-surface text-text-primary">⚡ In Progress</option>
              <option value="completed" className="bg-bg-surface text-text-primary">✅ Completed</option>
            </select>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
