'use client'

import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { ProfessionalMeeting } from '@/types'

interface MeetingModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    title: string
    date: string
    time: string
    location?: string | null
    notes?: string | null
    status?: 'upcoming' | 'completed' | 'cancelled'
  }) => Promise<boolean>
  meeting?: ProfessionalMeeting | null
}

export function MeetingModal({ isOpen, onClose, onSave, meeting }: MeetingModalProps) {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      if (meeting) {
        setTitle(meeting.title)
        setDate(meeting.date)
        setTime(meeting.time)
        setLocation(meeting.location || '')
        setNotes(meeting.notes || '')
        setStatus(meeting.status)
      } else {
        setTitle('')
        setDate(new Date().toISOString().split('T')[0])
        setTime('10:00')
        setLocation('')
        setNotes('')
        setStatus('upcoming')
      }
    }, 0)
    return () => clearTimeout(t)
  }, [meeting, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !date || !time) return

    setSubmitting(true)
    const success = await onSave({
      title: title.trim(),
      date,
      time,
      location: location.trim() || null,
      notes: notes.trim() || null,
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
      title={meeting ? '✏️ Edit Scheduled Sync' : '📅 Schedule Meeting'}
      description={meeting ? 'Update meeting details.' : 'Add a new sync to your schedule.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Meeting Title
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Sync with Team, Q3 Planning Review"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Time
            </label>
            <input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Location / Link (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Conference Room A, Meet Link"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
            Notes / Agenda (Optional)
          </label>
          <textarea
            placeholder="Agenda points or key references..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors resize-none"
          />
        </div>

        {meeting && (
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-1.5">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'upcoming' | 'completed' | 'cancelled')}
              className="w-full bg-bg-elevated border border-white/[0.08] focus:border-accent-glow rounded-xl px-4 py-2.5 text-sm text-text-primary outline-none transition-colors"
            >
              <option value="upcoming" className="bg-bg-surface text-text-primary">📅 Upcoming</option>
              <option value="completed" className="bg-bg-surface text-text-primary">✅ Completed</option>
              <option value="cancelled" className="bg-bg-surface text-text-primary">❌ Cancelled</option>
            </select>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Sync'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
