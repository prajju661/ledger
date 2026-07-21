'use client'

import { Phone, User } from 'lucide-react'
import toast from 'react-hot-toast'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'

interface EmergencyContactCardProps {
  name: string
  phone: string
  label: string // e.g. "Primary Emergency Contact" or "Primary Doctor"
  relationship?: string
}

export function EmergencyContactCard({
  name,
  phone,
  label,
  relationship,
}: EmergencyContactCardProps) {
  const hasPhone = !!phone.trim()

  return (
    <GlassCard accent="amber" className="p-6 border border-white/[0.08] relative overflow-hidden flex flex-col justify-between h-full">
      <div>
        <span className="text-xs font-semibold text-amber-500 uppercase tracking-wider block mb-2">
          {label}
        </span>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-text-secondary shrink-0">
            <User size={24} />
          </div>
          <div>
            <h4 className="text-lg font-bold text-text-primary tracking-tight">
              {name}
            </h4>
            {relationship && (
              <p className="text-xs text-text-secondary font-medium mt-0.5">
                Role: {relationship}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4">
        {hasPhone ? (
          <a
            href={`tel:${phone}`}
            className="inline-flex w-full"
            onClick={() => {
              toast.success(`Dialing ${phone}... (On a mobile phone, this opens your native dialer)`)
            }}
          >
            <Button
              variant="primary"
              className="w-full bg-linear-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-4 rounded-xl text-base shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2"
            >
              <Phone size={18} className="animate-pulse" />
              <span>Call {phone}</span>
            </Button>
          </a>
        ) : (
          <Button
            variant="ghost"
            disabled
            className="w-full text-text-muted py-4 rounded-xl text-sm border border-dashed border-white/[0.08]"
          >
            No Phone Number Set
          </Button>
        )}
      </div>
    </GlassCard>
  )
}
