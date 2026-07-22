'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, Calendar, MapPin, AlignLeft, Info, HelpCircle } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { MeetingModal } from './MeetingModal'
import { useProfessionalMeetings } from '@/hooks/useProfessionalMeetings'
import type { ProfessionalMeeting } from '@/types'
import { format, parseISO, isToday } from 'date-fns'

export function ProfessionalMeetingsWidget() {
  const { meetings, loading, addMeeting, updateMeeting, deleteMeeting } = useProfessionalMeetings(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMeeting, setEditingMeeting] = useState<ProfessionalMeeting | null>(null)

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

  const todayStr = format(new Date(), 'yyyy-MM-dd')
  const nowTimeStr = format(new Date(), 'HH:mm')

  // Grouping
  const todayMeetings = meetings.filter((m) => m.date === todayStr)

  // Find nearest upcoming meeting
  const sortedUpcoming = meetings
    .filter((m) => m.status === 'upcoming')
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date)
      return a.time.localeCompare(b.time)
    })

  const nextMeeting = sortedUpcoming.find(
    (m) => m.date > todayStr || (m.date === todayStr && m.time >= nowTimeStr)
  )

  const upcomingMeetings = sortedUpcoming.filter((m) => m.id !== nextMeeting?.id)
  const meetingCount = sortedUpcoming.length

  const handleEdit = (meeting: ProfessionalMeeting) => {
    setEditingMeeting(meeting)
    setModalOpen(true)
  }

  const handleAddClick = () => {
    setEditingMeeting(null)
    setModalOpen(true)
  }

  const handleSave = async (data: {
    title: string
    date: string
    time: string
    location?: string | null
    notes?: string | null
    status?: 'upcoming' | 'completed' | 'cancelled'
  }) => {
    if (editingMeeting) {
      return await updateMeeting(editingMeeting.id, data)
    } else {
      return await addMeeting(data)
    }
  }

  const statusBadge = (s: string) => {
    if (s === 'completed') return 'text-success bg-success/10 border-success/20'
    if (s === 'cancelled') return 'text-text-disabled bg-white/5 border-white/10 line-through'
    return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20'
  }

  return (
    <GlassCard className="p-6 h-full flex flex-col justify-between border border-white/[0.08] bg-gradient-to-br from-bg-elevated/40 to-bg-surface/60 min-h-[360px] glow-cyan">
      <div className="w-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
              📅 Meetings & Syncs
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Sync daily invitations & agenda plans
            </p>
          </div>
          <Button
            onClick={handleAddClick}
            size="sm"
            className="rounded-xl flex items-center gap-1 text-[11px] font-bold tracking-wide py-1.5 px-3 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20"
          >
            <Plus size={14} /> Schedule Meeting
          </Button>
        </div>

        {meetings.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
            <Calendar size={32} className="text-text-muted mb-2 animate-pulse" />
            <p className="text-sm font-semibold text-text-secondary">No meetings scheduled.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[200px]">
              Keep track of important syncs, standups, and presentations.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Top row showing quick stats */}
            <div className="flex justify-between items-center bg-white/[0.02] border border-white/[0.04] p-3 rounded-xl">
              <div>
                <span className="text-[10px] font-bold text-text-secondary block uppercase tracking-wider">
                  Upcoming Syncs
                </span>
                <span className="text-lg font-extrabold text-cyan-400 mt-0.5 block">
                  {meetingCount}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-text-secondary block uppercase tracking-wider">
                  Today's Meetings
                </span>
                <span className="text-lg font-extrabold text-white mt-0.5 block">
                  {todayMeetings.length}
                </span>
              </div>
            </div>

            {/* Next Meeting Section */}
            {nextMeeting && (
              <div className="p-3 bg-cyan-500/5 border border-cyan-500/10 rounded-xl relative overflow-hidden">
                <div className="absolute right-3 top-3 px-1.5 py-0.5 text-[8px] font-bold uppercase rounded border bg-cyan-400/20 text-cyan-300 border-cyan-400/30">
                  Next Up
                </div>
                <span className="text-[9px] font-extrabold uppercase text-cyan-400 tracking-wider">
                  {nextMeeting.time} — {isToday(parseISO(nextMeeting.date)) ? 'Today' : format(parseISO(nextMeeting.date), 'MMM d')}
                </span>
                <h4 className="text-xs font-extrabold text-text-primary mt-1 truncate max-w-[80%]">
                  {nextMeeting.title}
                </h4>
                {nextMeeting.location && (
                  <div className="flex items-center gap-1.5 text-[10px] text-text-secondary mt-1 truncate">
                    <MapPin size={10} className="text-cyan-400" />
                    <span>{nextMeeting.location}</span>
                  </div>
                )}
                {nextMeeting.notes && (
                  <p className="text-[10px] text-text-secondary mt-1.5 italic border-l border-white/10 pl-2 line-clamp-1">
                    "{nextMeeting.notes}"
                  </p>
                )}

                <div className="flex justify-end gap-1.5 mt-2.5 pt-2.5 border-t border-white/5">
                  <button
                    onClick={() => handleEdit(nextMeeting)}
                    className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-all duration-200"
                    title="Edit"
                  >
                    <Edit2 size={10} />
                  </button>
                  <button
                    onClick={() => deleteMeeting(nextMeeting.id)}
                    className="p-1 rounded bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all duration-200"
                    title="Delete"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              </div>
            )}

            {/* List scrollable section */}
            {upcomingMeetings.length > 0 && (
              <div>
                <h4 className="text-[10px] font-bold text-text-secondary block uppercase tracking-wider mb-2">
                  Later Syncs
                </h4>
                <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1 custom-scrollbar">
                  {upcomingMeetings.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-white/[0.04] bg-white/[0.01] hover:bg-white/[0.03]"
                    >
                      <div className="truncate max-w-[70%]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[9px] font-bold text-cyan-400">
                            {m.time}
                          </span>
                          <span className="text-[9px] text-text-muted">
                            {format(parseISO(m.date), 'MMM d')}
                          </span>
                        </div>
                        <h5 className="text-[11px] font-bold text-text-primary truncate mt-0.5">
                          {m.title}
                        </h5>
                      </div>

                      <div className="flex items-center gap-1shrink-0">
                        <button
                          onClick={() => handleEdit(m)}
                          className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.08] text-text-secondary hover:text-text-primary transition-all duration-200"
                          title="Edit"
                        >
                          <Edit2 size={10} />
                        </button>
                        <button
                          onClick={() => deleteMeeting(m.id)}
                          className="p-1 rounded bg-red-500/5 hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all duration-200"
                          title="Delete"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <MeetingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        meeting={editingMeeting}
      />
    </GlassCard>
  )
}
