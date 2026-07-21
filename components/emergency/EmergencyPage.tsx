'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, ArrowLeft, Heart, RefreshCw } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { EmergencyContactCard } from './EmergencyContactCard'
import { MedicalInfoCard } from './MedicalInfoCard'
import type { Profile, Routine } from '@/types'

interface EmergencyPageProps {
  profile: Profile
  todayMedicines: Routine[]
}

export function EmergencyPage({ profile, todayMedicines }: EmergencyPageProps) {
  const router = useRouter()
  const [sirenActive, setSirenActive] = useState(false)

  const bloodGroup = profile.blood_group || 'Unknown'
  const medicalNotes = profile.medical_notes || ''
  
  const doctorName = profile.doctor_name || 'No Doctor Configured'
  const doctorPhone = profile.doctor_phone || ''
  
  const contactName = profile.emergency_contact_name || 'No Contact Configured'
  const contactPhone = profile.emergency_contact_phone || ''

  const lastUpdatedFormatted = profile.updated_at
    ? format(parseISO(profile.updated_at), 'MMMM d, yyyy @ h:mm a')
    : 'Never'

  const toggleSiren = () => {
    setSirenActive((prev) => !prev)
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 pb-16 relative overflow-hidden ${sirenActive ? 'bg-red-950/40' : ''}`}>
      {/* Visual Siren Overlay (if activated) */}
      {sirenActive && (
        <div className="absolute inset-0 bg-red-600/10 animate-pulse pointer-events-none z-10 border-8 border-red-500" />
      )}

      {/* Header and Back Button */}
      <div className="max-w-4xl mx-auto px-4 pt-6 mb-6">
        <button
          onClick={() => router.push('/dashboard')}
          className="inline-flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors text-sm font-semibold mb-6 group cursor-pointer"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-error/10 border border-error/20 px-3 py-1 rounded-full text-error text-xs font-bold uppercase tracking-wider mb-2">
              <AlertTriangle size={14} className="animate-bounce" />
              <span>Emergency Mode Active</span>
            </div>
            <h1 className="text-3xl font-extrabold text-text-primary tracking-tight md:text-4xl">
              Medical & Emergency Info
            </h1>
            <p className="text-sm text-text-secondary mt-1">
              For {profile.name} — Please keep this screen open during an emergency.
            </p>
          </div>
          <div className="text-left md:text-right shrink-0">
            <p className="text-xs text-text-secondary font-medium uppercase tracking-wider flex items-center gap-1.5 justify-start md:justify-end">
              <RefreshCw size={12} className="text-text-muted" />
              Last Updated
            </p>
            <p className="text-xs text-text-muted font-mono font-bold mt-1">
              {lastUpdatedFormatted}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <main className="max-w-4xl mx-auto px-4 space-y-6">
        
        {/* Large Simulated Alert Trigger Button */}
        <GlassCard accent="amber" className="p-6 text-center border-red-500/20 shadow-2xl relative overflow-hidden">
          {sirenActive ? (
            <div className="space-y-4">
              <div className="inline-flex w-20 h-20 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center text-red-500 animate-pulse mb-2">
                <AlertTriangle size={48} className="animate-spin-slow" />
              </div>
              <h2 className="text-2xl font-black text-red-400 uppercase tracking-wide">
                Simulated Siren Alert Broadcasted!
              </h2>
              <p className="text-base text-text-secondary max-w-lg mx-auto">
                No real external call has been triggered. Please review your medical vitals and call the emergency contacts listed below immediately.
              </p>
              <Button
                variant="ghost"
                onClick={toggleSiren}
                className="mx-auto border-red-500/30 text-red-400 hover:bg-red-950/20 font-bold px-6 py-2.5 rounded-xl text-sm"
              >
                Deactivate Siren
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-text-primary tracking-tight">
                Simulated Emergency Broadcast
              </h3>
              <p className="text-sm text-text-secondary max-w-md mx-auto">
                Pressing this button activates a high-visibility flashing indicator on this screen to aid first responders or helpers.
              </p>
              <Button
                onClick={toggleSiren}
                variant="primary"
                className="w-full max-w-sm mx-auto bg-linear-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-extrabold text-xl py-5 rounded-2xl shadow-[0_0_25px_rgba(239,68,68,0.3)] hover:scale-[1.01] flex items-center justify-center gap-3 transition-transform"
              >
                <AlertTriangle size={24} className="animate-pulse" />
                <span>ACTIVATE VISUAL SIREN</span>
              </Button>
            </div>
          )}
        </GlassCard>

        {/* Reusable Medical Stats Card (Blood Group, Allergies, Medicines) */}
        <MedicalInfoCard
          bloodGroup={bloodGroup}
          medicalNotes={medicalNotes}
          todayMedicines={todayMedicines}
        />

        {/* Contact Information Cards */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-text-primary tracking-tight">
            📞 Direct Call Contacts
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Emergency Contact */}
            <EmergencyContactCard
              name={contactName}
              phone={contactPhone}
              label="Primary Emergency Contact"
              relationship="Family / Caregiver"
            />
            {/* Primary Doctor */}
            <EmergencyContactCard
              name={doctorName}
              phone={doctorPhone}
              label="Primary Care Doctor"
              relationship="Healthcare Professional"
            />
          </div>
        </div>

        {/* First Responder Guidance */}
        <GlassCard accent="none" className="p-6 bg-white/[0.02] border-dashed border-white/[0.08] text-center">
          <div className="flex justify-center mb-3 text-text-secondary">
            <Heart size={28} className="text-rose-500 animate-pulse-slow" />
          </div>
          <h4 className="text-base font-bold text-text-primary mb-1">
            Instructions for Helpers & First Responders
          </h4>
          <p className="text-xs text-text-secondary leading-relaxed max-w-xl mx-auto">
            This display shows the vital health particulars of {profile.name}. In case of medical emergencies, please use the call buttons to get in touch with the family members or primary physicians listed.
          </p>
        </GlassCard>

      </main>
    </div>
  )
}
