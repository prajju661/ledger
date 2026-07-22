'use client'

import { useState, useEffect } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import type { HealthMetric } from '@/types'

interface HealthMetricModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: {
    metric_type: HealthMetric['metric_type']
    value: string
    date: string
    time: string
    notes?: string | null
  }) => Promise<boolean>
  metric?: HealthMetric | null
}

const METRIC_TYPES = [
  { value: 'blood_pressure', label: '🩸 Blood Pressure (systolic/diastolic)', unit: 'mmHg', placeholder: 'e.g. 120/80' },
  { value: 'heart_rate', label: '💓 Heart Rate', unit: 'bpm', placeholder: 'e.g. 72' },
  { value: 'blood_sugar', label: '🍬 Blood Sugar', unit: 'mg/dL', placeholder: 'e.g. 95' },
  { value: 'weight', label: '⚖️ Weight', unit: 'kg', placeholder: 'e.g. 70.5' },
  { value: 'sleep_hours', label: '💤 Sleep Hours', unit: 'hours', placeholder: 'e.g. 7.5' },
  { value: 'water_intake', label: '💧 Water Intake', unit: 'glasses', placeholder: 'e.g. 6' },
  { value: 'mood', label: '😊 Mood', unit: '', placeholder: 'e.g. Good, Calm, Tired' },
  { value: 'energy_level', label: '⚡ Energy Level (1-10)', unit: 'score', placeholder: 'e.g. 8' },
] as const

export function HealthMetricModal({ isOpen, onClose, onSave, metric }: HealthMetricModalProps) {
  const [metricType, setMetricType] = useState<HealthMetric['metric_type']>('blood_pressure')
  const [value, setValue] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => {
      if (metric) {
        setMetricType(metric.metric_type)
        setValue(metric.value)
        setDate(metric.date)
        setTime(metric.time)
        setNotes(metric.notes || '')
      } else {
        setMetricType('blood_pressure')
        setValue('')
        setDate(new Date().toISOString().split('T')[0])
        // Current time format HH:MM
        const now = new Date()
        const hh = String(now.getHours()).padStart(2, '0')
        const mm = String(now.getMinutes()).padStart(2, '0')
        setTime(`${hh}:${mm}`)
        setNotes('')
      }
    }, 0)
    return () => clearTimeout(t)
  }, [metric, isOpen])

  const selectedTypeObj = METRIC_TYPES.find((t) => t.value === metricType) || METRIC_TYPES[0]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!metricType || !value.trim() || !date || !time) return

    setSubmitting(true)
    const success = await onSave({
      metric_type: metricType,
      value: value.trim(),
      date,
      time,
      notes: notes.trim() || null,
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
      title={metric ? '✏️ Edit Health Record' : ' Log Health Metric'}
      description={metric ? 'Update logged health records.' : 'Log vitals or daily habits manually.'}
    >
      <form onSubmit={handleSubmit} className="space-y-4 theme-elder">
        <div>
          <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
            Health Metric
          </label>
          <select
            value={metricType}
            onChange={(e) => {
              const newType = e.target.value as HealthMetric['metric_type']
              setMetricType(newType)
              // Reset value when changing type to avoid confusing units
              if (!metric) setValue('')
            }}
            className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
          >
            {METRIC_TYPES.map((type) => (
              <option key={type.value} value={type.value} className="bg-bg-surface text-text-primary">
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
            Reading Value {selectedTypeObj.unit ? `(${selectedTypeObj.unit})` : ''}
          </label>
          <input
            type="text"
            required
            placeholder={selectedTypeObj.placeholder}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
              Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
              Time
            </label>
            <input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-text-primary uppercase tracking-wider mb-2">
            Optional Notes
          </label>
          <textarea
            placeholder="e.g. After breakfast, Feeling slightly dizzy"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full bg-bg-elevated border border-white/20 focus:border-accent-glow rounded-xl px-4 py-3 text-base text-text-primary outline-none transition-colors resize-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting} className="text-base py-3">
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={submitting} className="text-base py-3 px-6">
            {submitting ? 'Saving...' : 'Save Reading'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
