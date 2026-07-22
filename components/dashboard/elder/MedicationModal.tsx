'use client'

import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { ElderMedication } from '@/types'

interface MedicationModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    name: string
    dosage: string
    frequency: string
    morning: boolean
    afternoon: boolean
    evening: boolean
    night: boolean
    reminder_time: string
    start_date: string
    end_date?: string | null
    notes?: string | null
    status?: 'active' | 'completed' | 'paused'
  }) => Promise<boolean>
  medication?: ElderMedication | null
}

export function MedicationModal({ isOpen, onClose, onSave, medication }: MedicationModalProps) {
  const [name, setName] = useState('')
  const [dosage, setDosage] = useState('')
  const [frequency, setFrequency] = useState('Daily')
  const [morning, setMorning] = useState(false)
  const [afternoon, setAfternoon] = useState(false)
  const [evening, setEvening] = useState(false)
  const [night, setNight] = useState(false)
  const [reminderTime, setReminderTime] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState<'active' | 'completed' | 'paused'>('active')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      if (medication) {
        setName(medication.name)
        setDosage(medication.dosage)
        setFrequency(medication.frequency)
        setMorning(medication.morning)
        setAfternoon(medication.afternoon)
        setEvening(medication.evening)
        setNight(medication.night)
        setReminderTime(medication.reminder_time.slice(0, 5))
        setStartDate(medication.start_date)
        setEndDate(medication.end_date || '')
        setNotes(medication.notes || '')
        setStatus(medication.status)
      } else {
        setName('')
        setDosage('1 pill')
        setFrequency('Daily')
        setMorning(true)
        setAfternoon(false)
        setEvening(false)
        setNight(false)
        setReminderTime('08:00')
        setStartDate(new Date().toISOString().split('T')[0])
        setEndDate('')
        setNotes('')
        setStatus('active')
      }
    }, 0)
    return () => clearTimeout(t)
  }, [medication, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !dosage.trim() || !reminderTime || !startDate) return

    setSubmitting(true)
    const success = await onSave({
      name: name.trim(),
      dosage: dosage.trim(),
      frequency,
      morning,
      afternoon,
      evening,
      night,
      reminder_time: reminderTime,
      start_date: startDate,
      end_date: endDate || null,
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
      title={medication ? '✏️ Edit Medication' : '💊 Add Medication'}
      description={medication ? 'Update medication details or schedule.' : 'Schedule a new medication.'}
    >
      <form onSubmit={handleSubmit} className="space-y-5 text-base theme-elder">
        <div>
          <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
            Medicine Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Aspirin, Metformin"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
              Dosage Guide
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 1 pill, 5 ml"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
              Frequency
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
            >
              <option value="Daily" className="bg-bg-surface text-text-primary">📅 Daily</option>
              <option value="Weekly" className="bg-bg-surface text-text-primary">📅 Weekly</option>
              <option value="As Needed" className="bg-bg-surface text-text-primary">⏳ As Needed</option>
            </select>
          </div>
        </div>

        {/* ⏰ Checkboxes for intake blocks */}
        <div>
          <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-3">
            Intake Schedule (Times of Day)
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex items-center gap-3 bg-white/[0.02] border border-white/10 p-3 rounded-xl cursor-pointer hover:bg-white/[0.04]">
              <input
                type="checkbox"
                checked={morning}
                onChange={(e) => setMorning(e.target.checked)}
                className="w-5 h-5 rounded border-white/20 bg-bg-elevated text-accent-primary focus:ring-0"
              />
              <span className="text-base font-bold text-text-primary">🌅 Morning</span>
            </label>
            <label className="flex items-center gap-3 bg-white/[0.02] border border-white/10 p-3 rounded-xl cursor-pointer hover:bg-white/[0.04]">
              <input
                type="checkbox"
                checked={afternoon}
                onChange={(e) => setAfternoon(e.target.checked)}
                className="w-5 h-5 rounded border-white/20 bg-bg-elevated text-accent-primary focus:ring-0"
              />
              <span className="text-base font-bold text-text-primary">☀️ Afternoon</span>
            </label>
            <label className="flex items-center gap-3 bg-white/[0.02] border border-white/10 p-3 rounded-xl cursor-pointer hover:bg-white/[0.04]">
              <input
                type="checkbox"
                checked={evening}
                onChange={(e) => setEvening(e.target.checked)}
                className="w-5 h-5 rounded border-white/20 bg-bg-elevated text-accent-primary focus:ring-0"
              />
              <span className="text-base font-bold text-text-primary">🌇 Evening</span>
            </label>
            <label className="flex items-center gap-3 bg-white/[0.02] border border-white/10 p-3 rounded-xl cursor-pointer hover:bg-white/[0.04]">
              <input
                type="checkbox"
                checked={night}
                onChange={(e) => setNight(e.target.checked)}
                className="w-5 h-5 rounded border-white/20 bg-bg-elevated text-accent-primary focus:ring-0"
              />
              <span className="text-base font-bold text-text-primary">🌙 Night</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
              Start Date
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
              Primary Reminder Time
            </label>
            <input
              type="time"
              required
              value={reminderTime}
              onChange={(e) => setReminderTime(e.target.value)}
              className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
              End Date (Optional)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
            />
          </div>

          {medication && (
            <div>
              <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'completed' | 'paused')}
                className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
              >
                <option value="active" className="bg-bg-surface text-text-primary">🟢 Active</option>
                <option value="completed" className="bg-bg-surface text-text-primary">✅ Completed</option>
                <option value="paused" className="bg-bg-surface text-text-primary">⏸️ Paused</option>
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
            Notes / Instructions (Optional)
          </label>
          <textarea
            placeholder="e.g. Take with food, Avoid grapefruit"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors resize-none"
          />
        </div>

        <div className="flex justify-end gap-4 pt-3">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting} className="text-base py-3">
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting} className="text-base py-3 px-6">
            {submitting ? 'Saving...' : 'Save Medication'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
