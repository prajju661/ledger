'use client'

import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { ChildHomework } from '@/types'

interface HomeworkModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    subject: string
    title: string
    description?: string | null
    due_date: string
    priority: 'low' | 'medium' | 'high'
  }) => Promise<boolean>
  homework?: ChildHomework | null
}

export function HomeworkModal({ isOpen, onClose, onSave, homework }: HomeworkModalProps) {
  const [subject, setSubject] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      if (homework) {
        setSubject(homework.subject)
        setTitle(homework.title)
        setDescription(homework.description || '')
        setDueDate(homework.due_date)
        setPriority(homework.priority)
      } else {
        setSubject('')
        setTitle('')
        setDescription('')
        // Default to today
        setDueDate(new Date().toISOString().split('T')[0])
        setPriority('medium')
      }
    }, 0)
    return () => clearTimeout(t)
  }, [homework, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !title.trim() || !dueDate) return

    setSubmitting(true)
    const success = await onSave({
      subject: subject.trim(),
      title: title.trim(),
      description: description.trim() || null,
      due_date: dueDate,
      priority,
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
      title={homework ? '✏️ Edit Homework' : '📚 Add Homework'}
      description={homework ? 'Update your homework assignment details.' : 'Add a new homework assignment to keep track of.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Subject
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Mathematics, Science, History"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Assignment Title
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Chapter 4 Exercises, Lab Report"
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
            placeholder="Add any extra notes or guidelines..."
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

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Homework'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
