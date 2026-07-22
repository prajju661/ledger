'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, Calendar, Clock, AlertTriangle, CheckSquare, Square, Check, Loader2 } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { MedicationModal } from './MedicationModal'
import { useElderMedications } from '@/hooks/useElderMedications'
import type { ElderMedication, ActivityLog } from '@/types'
import { format, parseISO, startOfDay, subDays } from 'date-fns'
import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function ElderMedicationsWidget() {
  const { medications, loading, addMedication, updateMedication, deleteMedication, takeMedication } = useElderMedications(true)
  const { data: logsData, mutate: mutateLogs } = useSWR<{ data: { logs: ActivityLog[] } }>('/api/logs?category=Medication', fetcher)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMedication, setEditingMedication] = useState<ElderMedication | null>(null)

  const activeMeds = medications.filter((m) => m.status === 'active')

  if (loading) {
    return (
      <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] min-h-[360px] theme-elder">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-white/10 rounded w-[45%]" />
          <div className="h-6 bg-white/10 rounded w-[70%]" />
          <div className="h-40 bg-white/5 rounded" />
        </div>
      </GlassCard>
    )
  }

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const currentHour = new Date().getHours()

  // Get all logs of today
  const todayLogs = (logsData?.data?.logs || []).filter(
    (l) => l.completed_at && format(parseISO(l.completed_at), 'yyyy-MM-dd') === todayStr
  )

  // Get all logs of the last 7 days for adherence calculation
  const sevenDaysAgo = subDays(startOfDay(new Date()), 7)
  const last7DaysLogs = (logsData?.data?.logs || []).filter(
    (l) => l.completed_at && parseISO(l.completed_at) >= sevenDaysAgo
  )

  // Adherence Percentage calculation
  let expectedIntakesLast7Days = 0
  activeMeds.forEach((m) => {
    let timesPerDay = 0
    if (m.morning) timesPerDay++
    if (m.afternoon) timesPerDay++
    if (m.evening) timesPerDay++
    if (m.night) timesPerDay++
    
    // Standard frequency multiply
    expectedIntakesLast7Days += timesPerDay * 7
  })

  const actualIntakesLast7Days = last7DaysLogs.length
  const adherence = expectedIntakesLast7Days > 0
    ? Math.min(Math.round((actualIntakesLast7Days / expectedIntakesLast7Days) * 100), 100)
    : 100

  // Identify today's expected periods
  const getPeriodsForMed = (med: ElderMedication) => {
    const list: ('Morning' | 'Afternoon' | 'Evening' | 'Night')[] = []
    if (med.morning) list.push('Morning')
    if (med.afternoon) list.push('Afternoon')
    if (med.evening) list.push('Evening')
    if (med.night) list.push('Night')
    return list
  }

  // Check if taken today
  const isTakenToday = (medId: string, period: string) => {
    return todayLogs.some(
      (l) => l.notes === `medication_id:${medId}` && l.title.includes(`(${period})`)
    )
  }

  // Missed period check
  const isMissed = (med: ElderMedication, period: 'Morning' | 'Afternoon' | 'Evening' | 'Night') => {
    if (isTakenToday(med.id, period)) return false
    
    // Check if period time has passed
    if (period === 'Morning' && currentHour >= 12) return true
    if (period === 'Afternoon' && currentHour >= 17) return true
    if (period === 'Evening' && currentHour >= 21) return true
    return false
  }

  // Count missed, completed today
  let missedCount = 0
  let completedTodayCount = 0
  let totalExpectedToday = 0

  activeMeds.forEach((m) => {
    const periods = getPeriodsForMed(m)
    periods.forEach((p) => {
      totalExpectedToday++
      if (isTakenToday(m.id, p)) {
        completedTodayCount++
      } else if (isMissed(m, p)) {
        missedCount++
      }
    })
  })

  // Find Next Reminder
  const sortedActive = [...activeMeds].sort((a, b) => a.reminder_time.localeCompare(b.reminder_time))
  const nextReminderMed = sortedActive.find((m) => {
    const medTime = m.reminder_time.slice(0, 5)
    const currentTimeStr = format(new Date(), 'HH:mm')
    return medTime >= currentTimeStr
  }) || sortedActive[0] // fallback to first med of day

  const handleEdit = (med: ElderMedication) => {
    setEditingMedication(med)
    setModalOpen(true)
  }

  const handleAddClick = () => {
    setEditingMedication(null)
    setModalOpen(true)
  }

  const handleSave = async (data: {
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
  }) => {
    if (editingMedication) {
      return await updateMedication(editingMedication.id, data)
    } else {
      return await addMedication(data)
    }
  }

  const handleTakeMedClick = async (med: ElderMedication, period: 'Morning' | 'Afternoon' | 'Evening' | 'Night') => {
    const success = await takeMedication(med, period)
    if (success) {
      void mutateLogs()
    }
  }

  const periodColor = (period: string) => {
    if (period === 'Morning') return 'text-amber-400 bg-amber-400/10 border-amber-400/20'
    if (period === 'Afternoon') return 'text-sky-400 bg-sky-400/10 border-sky-400/20'
    if (period === 'Evening') return 'text-orange-400 bg-orange-400/10 border-orange-400/20'
    return 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20'
  }

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px] theme-elder glow-amber">
      <div className="w-full space-y-4">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-text-primary flex items-center gap-2">
              💊 Medication Tracker
            </h3>
            <p className="text-sm text-text-secondary mt-0.5">
              Check off your scheduled pills
            </p>
          </div>
          <Button
            onClick={handleAddClick}
            size="lg"
            className="rounded-2xl flex items-center gap-1.5 text-sm font-black py-2.5 px-4 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20 border-white/10"
          >
            <Plus size={16} /> Add Medication
          </Button>
        </div>

        {/* Adherence & Next Reminder */}
        {activeMeds.length > 0 && (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/[0.02] border border-white/10 p-3 rounded-2xl flex flex-col justify-between">
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider block">Adherence (7d)</span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-emerald-400">{adherence}%</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full mt-2 overflow-hidden border border-white/5">
                <div className="bg-emerald-400 h-full rounded-full" style={{ width: `${adherence}%` }} />
              </div>
            </div>

            <div className="bg-white/[0.02] border border-white/10 p-3 rounded-2xl flex flex-col justify-between">
              <span className="text-xs font-bold text-text-secondary uppercase tracking-wider block">Next Up</span>
              {nextReminderMed ? (
                <div className="mt-1">
                  <span className="text-base font-extrabold text-amber-300 block truncate">{nextReminderMed.name}</span>
                  <span className="text-xs text-text-secondary font-bold font-mono mt-0.5 block flex items-center gap-1">
                    <Clock size={12} className="text-amber-400" /> {nextReminderMed.reminder_time.slice(0, 5)}
                  </span>
                </div>
              ) : (
                <span className="text-sm font-bold text-text-muted mt-1">All clear</span>
              )}
            </div>
          </div>
        )}

        {/* Statistics Bar */}
        {activeMeds.length > 0 && (
          <div className="grid grid-cols-3 gap-2 py-1.5 border-t border-b border-white/5">
            <div className="text-center">
              <span className="text-[10px] font-bold text-text-secondary uppercase block">Taken today</span>
              <span className="text-base font-extrabold text-emerald-400 mt-0.5 block">{completedTodayCount} / {totalExpectedToday}</span>
            </div>
            <div className="text-center">
              <span className="text-[10px] font-bold text-text-secondary uppercase block">Missed today</span>
              <span className={`text-base font-extrabold mt-0.5 block ${missedCount > 0 ? 'text-red-400' : 'text-text-muted'}`}>{missedCount}</span>
            </div>
            <div className="text-center">
              <span className="text-[10px] font-bold text-text-secondary uppercase block">Active Rx</span>
              <span className="text-base font-extrabold text-white mt-0.5 block">{activeMeds.length}</span>
            </div>
          </div>
        )}

        {/* Medication Intake Checklists */}
        {activeMeds.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <Calendar size={32} className="text-text-secondary mb-2" />
            <p className="text-base font-bold text-text-primary">No medications added.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[200px]">
              Tap the button above to schedule your daily wellness pills.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5 max-h-[160px] overflow-y-auto pr-1 custom-scrollbar">
            {activeMeds.map((med) => {
              const periods = getPeriodsForMed(med)
              return (
                <div
                  key={med.id}
                  className="p-3.5 rounded-2xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] flex flex-col gap-2.5 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="truncate max-w-[70%]">
                      <h4 className="text-base font-black text-text-primary truncate">{med.name}</h4>
                      <p className="text-xs text-text-secondary font-bold mt-0.5">
                        Dosage: {med.dosage} ({med.frequency})
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleEdit(med)}
                        className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteMedication(med.id)}
                        className="p-2 rounded-xl bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Period actions checklist */}
                  <div className="flex flex-wrap gap-2">
                    {periods.map((p) => {
                      const taken = isTakenToday(med.id, p)
                      const missed = isMissed(med, p)
                      return (
                        <button
                          key={p}
                          disabled={taken}
                          onClick={() => handleTakeMedClick(med, p)}
                          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border transition-all ${
                            taken
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-md shadow-emerald-500/5 cursor-not-allowed opacity-90'
                              : missed
                              ? 'bg-red-500/5 border-red-500/15 text-red-400 hover:bg-red-500/10'
                              : 'bg-white/[0.02] border-white/10 text-text-primary hover:bg-white/[0.06] hover:border-white/20 active:scale-95'
                          }`}
                        >
                          {taken ? (
                            <Check size={12} className="text-emerald-400 stroke-[3px]" />
                          ) : missed ? (
                            <AlertTriangle size={12} className="text-red-400" />
                          ) : null}
                          <span>{p}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <MedicationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        medication={editingMedication}
      />
    </GlassCard>
  )
}
