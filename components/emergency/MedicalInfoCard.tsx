'use client'

import { ShieldAlert, Activity, Pill } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import type { Routine } from '@/types'

interface MedicalInfoCardProps {
  bloodGroup: string
  medicalNotes: string
  todayMedicines: Routine[]
}

export function MedicalInfoCard({
  bloodGroup,
  medicalNotes,
  todayMedicines,
}: MedicalInfoCardProps) {
  const bloodGroupClean = bloodGroup && bloodGroup !== 'Unknown' ? bloodGroup : 'Not Specified'
  const medicalNotesClean = medicalNotes && medicalNotes.trim() ? medicalNotes : 'No allergies or specific conditions logged.'

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Vital Stats Card */}
      <GlassCard accent="indigo" className="p-6 border border-white/[0.08]">
        <span className="text-xs font-semibold text-accent-glow uppercase tracking-wider block mb-4">
          ❤️ Vital Medical Details
        </span>
        
        <div className="space-y-5">
          {/* Blood Group */}
          <div className="flex items-start justify-between border-b border-white/[0.04] pb-4">
            <div>
              <h5 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-1">
                Blood Group
              </h5>
              <p className="text-text-primary text-sm font-medium">
                Used in case transfusion details are needed.
              </p>
            </div>
            <Badge variant="error" className="text-2xl font-black px-4 py-1.5 animate-pulse-slow shrink-0 select-none">
              🩸 {bloodGroupClean}
            </Badge>
          </div>

          {/* Allergies / Notes */}
          <div className="flex gap-3">
            <div className="text-amber-500 shrink-0 mt-0.5">
              <ShieldAlert size={20} />
            </div>
            <div>
              <h5 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-1">
                Allergies & Medical Conditions
              </h5>
              <p className="text-text-primary text-base font-semibold leading-relaxed">
                {medicalNotesClean}
              </p>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Medication Details Card */}
      <GlassCard accent="cyan" className="p-6 border border-white/[0.08]">
        <span className="text-xs font-semibold text-cyan-500 uppercase tracking-wider block mb-4">
          💊 {"Today's Medicines"}
        </span>

        {todayMedicines.length > 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary font-medium">
              List of active daily prescriptions and schedule:
            </p>
            <div className="space-y-2.5 max-h-[180px] overflow-y-auto pr-1">
              {todayMedicines.map((med) => (
                <div
                  key={med.id}
                  className="flex items-center gap-3 bg-white/[0.02] border border-white/[0.04] rounded-xl p-3"
                >
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-500 shrink-0">
                    <Pill size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-text-primary truncate">
                      {med.title}
                    </p>
                    {med.notes && (
                      <p className="text-xs text-text-secondary truncate mt-0.5">
                        {med.notes}
                      </p>
                    )}
                  </div>
                  {med.reminder_time && (
                    <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/5 border border-cyan-500/10 px-2 py-0.5 rounded-md">
                      ⏰ {med.reminder_time}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center text-text-secondary">
            <Activity size={32} className="text-text-muted mb-2 animate-pulse-slow" />
            <p className="text-sm font-medium italic">No medications scheduled for today.</p>
            <p className="text-xs text-text-muted mt-1 max-w-[250px]">
              Set up medication routines in settings or medication tracker.
            </p>
          </div>
        )}
      </GlassCard>
    </div>
  )
}
