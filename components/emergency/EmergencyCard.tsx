'use client'

import { useRouter } from 'next/navigation'
import { Pill, User, Heart, AlertOctagon, ChevronRight, Phone, Plus } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import type { Profile, Routine } from '@/types'

interface EmergencyCardProps {
  profile: Profile | null
  todayMedicines: Routine[]
}

export function EmergencyCard({ profile, todayMedicines }: EmergencyCardProps) {
  const router = useRouter()

  const bloodGroup = profile?.blood_group || 'Unknown'
  const doctorName = profile?.doctor_name || 'Not Configured'
  const doctorPhone = profile?.doctor_phone || ''
  const contactName = profile?.emergency_contact_name || ''
  const contactPhone = profile?.emergency_contact_phone || ''
  const medicalNotes = profile?.medical_notes || ''

  const hasContact = !!contactPhone && !!contactName && contactName !== 'Not Configured' && contactName !== 'No Contact Configured'

  const handleAccessEmergencyMode = (e: React.MouseEvent) => {
    e.stopPropagation()
    router.push('/dashboard/emergency')
  }

  const handleAddContactClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    router.push('/dashboard/settings')
  }

  const handleCallClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    window.location.href = `tel:${contactPhone}`
  }

  return (
    <GlassCard
      accent="indigo"
      hover
      onClick={() => router.push('/dashboard/emergency')}
      className="p-5 flex flex-col justify-between h-full relative overflow-hidden group select-none border-red-500/20"
    >
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-error animate-pulse" />
            <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
              Emergency Widget
            </h3>
          </div>
          {bloodGroup && bloodGroup !== 'Unknown' && (
            <Badge variant="error" className="font-extrabold text-xs px-2 py-0.5 animate-pulse-slow">
              🩸 {bloodGroup}
            </Badge>
          )}
        </div>

        {/* 🚨 Big Red Emergency Button */}
        <div className="mb-5">
          <Button
            onClick={handleAccessEmergencyMode}
            variant="primary"
            className="w-full bg-linear-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-lg py-6 rounded-2xl shadow-[0_0_30px_rgba(239,68,68,0.4)] hover:shadow-[0_0_40px_rgba(239,68,68,0.6)] border border-red-500/30 flex items-center justify-center gap-3 transition-all duration-300"
          >
            <AlertOctagon className="w-6 h-6 animate-bounce" />
            <span>🚨 EMERGENCY MODE</span>
          </Button>
        </div>

        {/* Medical & Contact Summaries */}
        <div className="space-y-4 mb-5 text-sm">
          {/* Emergency Contact */}
          <div>
            <div className="flex items-center gap-1.5 text-text-secondary font-semibold mb-1 text-xs uppercase tracking-wider">
              <User size={14} className="text-cyan-500" />
              <span>📞 Emergency Contact</span>
            </div>
            <div className="pl-5">
              {hasContact ? (
                <div className="space-y-2">
                  <div>
                    <p className="font-bold text-text-primary truncate">{contactName}</p>
                    <p className="text-xs text-text-secondary font-mono font-bold">{contactPhone}</p>
                  </div>
                  <Button
                    onClick={handleCallClick}
                    size="sm"
                    className="rounded-xl flex items-center gap-1.5 text-xs font-black py-1.5 px-3 bg-cyan-500 hover:bg-cyan-600 text-white shadow-md border-cyan-400/20"
                  >
                    <Phone size={12} /> Call Contact
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-red-400 font-bold italic">
                    No emergency contact configured.
                  </p>
                  <Button
                    onClick={handleAddContactClick}
                    size="sm"
                    className="rounded-xl flex items-center gap-1 text-[11px] font-bold py-1.5 px-3 bg-white/10 hover:bg-white/20 text-white border border-white/10"
                  >
                    <Plus size={12} /> Add Emergency Contact
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Emergency Notes */}
          {medicalNotes && (
            <div>
              <div className="flex items-center gap-1.5 text-text-secondary font-semibold mb-1 text-xs uppercase tracking-wider">
                <AlertOctagon size={14} className="text-amber-500" />
                <span>📝 Emergency Medical Notes</span>
              </div>
              <p className="pl-5 text-xs text-text-secondary line-clamp-2 italic">
                "{medicalNotes}"
              </p>
            </div>
          )}

          {/* Today's Medicines */}
          <div>
            <div className="flex items-center gap-1.5 text-text-secondary font-semibold mb-1 text-xs uppercase tracking-wider">
              <Pill size={14} className="text-amber-500" />
              <span>💊 {"Today's Medicines"}</span>
            </div>
            {todayMedicines.length > 0 ? (
              <ul className="pl-5 list-disc space-y-1 text-text-primary">
                {todayMedicines.slice(0, 2).map((med) => (
                  <li key={med.id} className="truncate font-medium text-xs">
                    {med.title} {med.reminder_time ? `(${med.reminder_time.slice(0, 5)})` : ''}
                  </li>
                ))}
                {todayMedicines.length > 2 && (
                  <li className="text-xs text-text-secondary italic list-none mt-0.5">
                    + {todayMedicines.length - 2} more medicines.
                  </li>
                )}
              </ul>
            ) : (
              <p className="text-text-secondary text-xs italic pl-5">
                No medicines scheduled for today.
              </p>
            )}
          </div>

          {/* Doctor Info */}
          <div>
            <div className="flex items-center gap-1.5 text-text-secondary font-semibold mb-1 text-xs uppercase tracking-wider">
              <Heart size={14} className="text-emerald-500" />
              <span>🏥 Doctor Information</span>
            </div>
            <div className="pl-5">
              <p className="font-bold text-text-primary truncate">{doctorName}</p>
              {doctorPhone && (
                <p className="text-xs text-text-secondary font-mono font-bold">{doctorPhone}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer link */}
      <div className="flex items-center justify-end text-xs text-accent-glow font-bold group-hover:translate-x-1 transition-transform">
        <span>View emergency profiles</span>
        <ChevronRight size={14} />
      </div>
    </GlassCard>
  )
}
