'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Camera, Lock, Mail } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Avatar } from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'
import { Toggle } from '@/components/ui/Toggle'
import type { Profile } from '@/types'

interface ProfileTabProps {
  profile: Profile
  userEmail: string
}

export function ProfileTab({ profile, userEmail }: ProfileTabProps) {
  const [name, setName] = useState(profile.name ?? '')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url ?? null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [autoSend, setAutoSend] = useState(false)

  // Load Auto Send settings on mount
  useEffect(() => {
    const saved = localStorage.getItem('lifeledger_voice_autosend')
    if (saved !== null) {
      setTimeout(() => {
        setAutoSend(saved === 'true')
      }, 0)
    }
  }, [])

  // Sync setting if updated in chat panel
  useEffect(() => {
    const handleStorageChange = () => {
      const saved = localStorage.getItem('lifeledger_voice_autosend')
      if (saved !== null) {
        setAutoSend(saved === 'true')
      }
    }
    window.addEventListener('storage', handleStorageChange)
    return () => {
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  const handleToggleAutoSend = useCallback((checked: boolean) => {
    setAutoSend(checked)
    localStorage.setItem('lifeledger_voice_autosend', String(checked))
    window.dispatchEvent(new Event('storage'))
  }, [])

  const [bloodGroup, setBloodGroup] = useState(profile.blood_group ?? '')
  const [doctorName, setDoctorName] = useState(profile.doctor_name ?? '')
  const [doctorPhone, setDoctorPhone] = useState(profile.doctor_phone ?? '')
  const [emergencyContactName, setEmergencyContactName] = useState(profile.emergency_contact_name ?? '')
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(profile.emergency_contact_phone ?? '')
  const [medicalNotes, setMedicalNotes] = useState(profile.medical_notes ?? '')

  const avatarBucket = process.env.NEXT_PUBLIC_AVATARS_BUCKET ?? 'avatars'

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a JPEG, PNG, or WebP image.')
      return
    }

    // Validate size (max 2 MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be smaller than 2 MB.')
      return
    }

    setPendingFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  async function handleRemoveAvatar() {
    setPendingFile(null)
    setPreviewUrl(null)
    setAvatarUrl(null)
  }

  async function handleSave() {
    if (!name.trim()) {
      toast.error('Name cannot be empty.')
      return
    }

    setIsSaving(true)
    try {
      let newAvatarUrl = avatarUrl

      // Upload avatar if a new file is pending
      if (pendingFile) {
        const supabase = createClient()
        const ext = pendingFile.name.split('.').pop() ?? 'jpg'
        const filePath = `${profile.id}.${ext}`

        const { error: uploadError } = await supabase.storage
          .from(avatarBucket)
          .upload(filePath, pendingFile, { upsert: true })

        if (uploadError) {
          toast.error('Failed to upload avatar. Try again.')
          setIsSaving(false)
          return
        }

        const { data: { publicUrl } } = supabase.storage
          .from(avatarBucket)
          .getPublicUrl(filePath)

        newAvatarUrl = publicUrl
      }

      const payload: Record<string, string | null> = { name: name.trim(), avatar_url: newAvatarUrl }
      if (profile.user_type === 'elder') {
        payload.blood_group = bloodGroup
        payload.doctor_name = doctorName
        payload.doctor_phone = doctorPhone
        payload.emergency_contact_name = emergencyContactName
        payload.emergency_contact_phone = emergencyContactPhone
        payload.medical_notes = medicalNotes
      }

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const json = await res.json()
      if (!res.ok || json.error) {
        toast.error(json.error ?? 'Failed to save profile.')
        return
      }

      setAvatarUrl(newAvatarUrl)
      setPendingFile(null)
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
        setPreviewUrl(null)
      }
      toast.success('Profile updated!')
    } catch {
      toast.error('Something went wrong. Try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const displayAvatar = previewUrl ?? avatarUrl
  const memberSince = format(new Date(profile.created_at), 'MMMM yyyy')

  return (
    <div className="space-y-4">
      {/* Avatar + Name */}
      <GlassCard className="p-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-5">
          Profile Info
        </h3>

        {/* Avatar upload */}
        <div className="flex items-start gap-5 mb-6">
          <div className="relative group">
            <Avatar
              name={name || profile.name}
              src={displayAvatar}
              size={80}
              className="ring-2 ring-white/10"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              aria-label="Change avatar"
            >
              <Camera size={20} className="text-white" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleFileChange}
              aria-label="Upload avatar"
            />
          </div>

          <div className="pt-1">
            <p className="text-sm font-medium text-text-primary mb-1">Profile Photo</p>
            <p className="text-xs text-text-muted mb-3">JPEG, PNG, or WebP — max 2 MB</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-accent-primary hover:underline"
              >
                Change photo
              </button>
              {displayAvatar && (
                <>
                  <span className="text-text-muted text-xs">·</span>
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="text-xs text-error hover:underline"
                  >
                    Remove
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Name field */}
        <div className="space-y-4">
          <Input
            label="Display Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            maxLength={100}
          />

          {profile.user_type === 'elder' && (
            <div className="border-t border-white/[0.08] pt-4 space-y-4">
              <h4 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                <span>🚨</span> Medical & Emergency Settings
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label htmlFor="bloodGroup" className="text-xs font-medium text-text-secondary mb-1.5">
                    Blood Group
                  </label>
                  <select
                    id="bloodGroup"
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="glass-input w-full bg-bg-surface/50 text-text-primary text-sm rounded-xl py-2 px-3 focus:outline-none focus:ring-1 focus:ring-accent-primary"
                  >
                    <option value="" className="bg-bg-surface">Select Blood Group</option>
                    <option value="A+" className="bg-bg-surface">A+</option>
                    <option value="A-" className="bg-bg-surface">A-</option>
                    <option value="B+" className="bg-bg-surface">B+</option>
                    <option value="B-" className="bg-bg-surface">B-</option>
                    <option value="AB+" className="bg-bg-surface">AB+</option>
                    <option value="AB-" className="bg-bg-surface">AB-</option>
                    <option value="O+" className="bg-bg-surface">O+</option>
                    <option value="O-" className="bg-bg-surface">O-</option>
                    <option value="Unknown" className="bg-bg-surface">Unknown</option>
                  </select>
                </div>
                
                <Input
                  label="Allergies / Medical Notes"
                  value={medicalNotes}
                  onChange={(e) => setMedicalNotes(e.target.value)}
                  placeholder="e.g. Penicillin allergy, Diabetes"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Emergency Contact Name"
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  placeholder="e.g. John Doe (Son)"
                />
                <Input
                  label="Emergency Contact Phone"
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  placeholder="e.g. +1 555-0199"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Primary Doctor Name"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Smith"
                />
                <Input
                  label="Primary Doctor Phone"
                  value={doctorPhone}
                  onChange={(e) => setDoctorPhone(e.target.value)}
                  placeholder="e.g. +1 555-0144"
                />
              </div>
            </div>
          )}

          <Button
            onClick={handleSave}
            isLoading={isSaving}
            disabled={isSaving}
            className="w-full mt-4"
          >
            Save Changes
          </Button>
        </div>
      </GlassCard>

      {/* Voice Preferences */}
      <GlassCard className="p-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
          Voice Preferences
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-text-primary mb-1">
              Auto Send Chat Messages
            </p>
            <p className="text-xs text-text-muted">
              Automatically send messages immediately after voice recognition finishes.
            </p>
          </div>
          <Toggle
            checked={autoSend}
            onChange={handleToggleAutoSend}
          />
        </div>
      </GlassCard>

      {/* Read-only info */}
      <GlassCard className="p-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
          Account Details
        </h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Mail size={15} className="text-text-muted shrink-0" />
            <span className="text-text-secondary">{userEmail}</span>
            <Lock size={13} className="text-text-muted ml-auto shrink-0" />
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-text-muted text-xs w-[15px] text-center">📅</span>
            <span className="text-text-secondary">Member since {memberSince}</span>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
