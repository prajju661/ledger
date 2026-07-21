'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Users, Shield, Calendar, Award, Pill, Trash2, Settings2, Eye, Info, Clock, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/Toggle'
import { Avatar } from '@/components/ui/Avatar'
import { Modal } from '@/components/ui/Modal'
import { format, parseISO } from 'date-fns'
import type { Profile, Routine, Goal } from '@/types'

interface FamilySharingPageProps {
  profile: Profile
}

interface FamilyMember {
  id: string
  name: string
  email: string
  avatar_url: string | null
  user_type: string
}

interface SharedPermissions {
  share_routines: boolean
  share_medicines: boolean
  share_emergency: boolean
  share_goals: boolean
}

interface Connection {
  id: string
  status: 'pending' | 'accepted'
  relationship: string | null
  created_at: string
  is_owner: boolean
  member: FamilyMember
  outgoingPermissions: SharedPermissions
  incomingPermissions: SharedPermissions
}

export function FamilySharingPage({ profile }: FamilySharingPageProps) {
  const [connections, setConnections] = useState<Connection[]>([])
  const [loading, setLoading] = useState(true)
  const [isInviteOpen, setIsInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRelation, setInviteRelation] = useState('')
  const [inviting, setInviting] = useState(false)

  // Outgoing sharing edit states
  const [editingPermissionsConnId, setEditingPermissionsConnId] = useState<string | null>(null)
  
  // Viewing shared data states
  const [viewingMember, setViewingMember] = useState<FamilyMember | null>(null)
  const [sharedData, setSharedData] = useState<{
    routines: Routine[] | null
    medicines: Routine[] | null
    emergency: Profile | null
    goals: Goal[] | null
  } | null>(null)
  const [loadingSharedData, setLoadingSharedData] = useState(false)

  const fetchConnections = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/family/connections')
      const json = await res.json()
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to fetch family connections.')
      }
      setConnections(json.data || [])
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const t = setTimeout(() => {
      void fetchConnections()
    }, 0)
    return () => clearTimeout(t)
  }, [fetchConnections])

  // Handle invitation submission
  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    
    setInviting(true)
    try {
      const res = await fetch('/api/family/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          relationship: inviteRelation.trim() || null,
        }),
      })
      const json = await res.json()
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Invitation failed.')
      }
      toast.success('Invitation sent successfully!')
      setInviteEmail('')
      setInviteRelation('')
      setIsInviteOpen(false)
      void fetchConnections()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Could not send invitation.')
    } finally {
      setInviting(false)
    }
  }

  // Accept incoming invitation
  const handleAccept = async (id: string) => {
    try {
      const res = await fetch('/api/family/connections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'accepted' }),
      })
      const json = await res.json()
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to accept invitation.')
      }
      toast.success('Invitation accepted!')
      void fetchConnections()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Could not accept invitation.')
    }
  }

  // Remove connection or decline invite
  const handleRemove = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove the connection with ${name}?`)) return

    try {
      const res = await fetch('/api/family/connections', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      const json = await res.json()
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to delete connection.')
      }
      toast.success('Connection removed.')
      void fetchConnections()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Could not delete connection.')
    }
  }

  // Save permission switches
  const handleTogglePermission = async (connId: string, field: keyof SharedPermissions, value: boolean) => {
    // Find current permissions
    const connIndex = connections.findIndex(c => c.id === connId)
    if (connIndex === -1) return

    const updatedPermissions = {
      ...connections[connIndex].outgoingPermissions,
      [field]: value,
    }

    try {
      const res = await fetch('/api/family/connections', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: connId, permissions: updatedPermissions }),
      })
      const json = await res.json()
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to save permissions.')
      }
      
      // Update local state
      setConnections(prev => prev.map(c => {
        if (c.id === connId) {
          return {
            ...c,
            outgoingPermissions: updatedPermissions,
          }
        }
        return c
      }))
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to update settings.')
    }
  }

  // Load target member's shared data inside modal
  const handleViewSharedData = async (member: FamilyMember) => {
    setViewingMember(member)
    setLoadingSharedData(true)
    setSharedData(null)
    
    try {
      const res = await fetch(`/api/family/shared?memberId=${member.id}`)
      const json = await res.json()
      if (!res.ok || json.error) {
        throw new Error(json.error ?? 'Failed to fetch shared information.')
      }
      setSharedData(json.data)
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to load shared details.')
      setViewingMember(null)
    } finally {
      setLoadingSharedData(false)
    }
  }

  // Filter connections into categories
  const accepted = connections.filter(c => c.status === 'accepted')
  const incoming = connections.filter(c => c.status === 'pending' && !c.is_owner)
  const outgoing = connections.filter(c => c.status === 'pending' && c.is_owner)

  const isElder = profile.user_type === 'elder'

  return (
    <div className="space-y-6">
      {/* Dynamic Header Note for Elder user */}
      <GlassCard className="p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-accent-primary/10 border border-accent-primary/20 text-accent-glow shrink-0">
              <Users size={24} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-text-primary">Family Sharing</h2>
              <p className="text-sm text-text-secondary mt-1">
                Securely connect with loved ones and share vital routines, medication compliance, and emergency numbers.
              </p>
              {isElder && (
                <div className="flex items-center gap-2 mt-3 text-amber-400 bg-amber-400/10 border border-amber-400/20 px-3 py-1.5 rounded-xl text-xs font-semibold">
                  <Shield size={14} />
                  <span>Only information you choose to share below will be visible to connected family.</span>
                </div>
              )}
            </div>
          </div>
          <Button onClick={() => setIsInviteOpen(true)} className="gap-2 cursor-pointer whitespace-nowrap shrink-0">
            <Plus size={16} />
            Invite Member
          </Button>
        </div>
      </GlassCard>

      {/* Loading overlay */}
      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3">
          <span className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-text-secondary">Loading family data…</span>
        </div>
      ) : (
        <>
          {/* Incoming invitations */}
          {incoming.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
                📩 Received Invitations ({incoming.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {incoming.map(conn => (
                  <GlassCard key={conn.id} className="p-4 flex items-center justify-between border border-white/[0.08] relative overflow-hidden bg-white/[0.01]">
                    <div className="flex items-center gap-3">
                      <Avatar name={conn.member.name} src={conn.member.avatar_url} size={40} />
                      <div>
                        <h4 className="text-sm font-bold text-text-primary">{conn.member.name}</h4>
                        <p className="text-xs text-text-muted">{conn.member.email}</p>
                        {conn.relationship && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] bg-white/[0.06] text-text-secondary font-medium">
                            Role: {conn.relationship}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAccept(conn.id)}
                        className="w-8 h-8 rounded-lg bg-success/15 border border-success/30 hover:bg-success/25 text-success flex items-center justify-center transition-all cursor-pointer"
                        title="Accept Invitation"
                        aria-label="Accept"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => handleRemove(conn.id, conn.member.name)}
                        className="w-8 h-8 rounded-lg bg-error/15 border border-error/30 hover:bg-error/25 text-error flex items-center justify-center transition-all cursor-pointer"
                        title="Decline Invitation"
                        aria-label="Decline"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* Pending sent requests */}
          {outgoing.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
                ⏳ Sent Invitations ({outgoing.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {outgoing.map(conn => (
                  <GlassCard key={conn.id} className="p-4 flex items-center justify-between border border-white/[0.08] bg-white/[0.01]">
                    <div className="flex items-center gap-3">
                      <Avatar name={conn.member.name} src={conn.member.avatar_url} size={40} />
                      <div>
                        <h4 className="text-sm font-bold text-text-primary">{conn.member.name}</h4>
                        <p className="text-xs text-text-muted">{conn.member.email}</p>
                        <span className="inline-flex items-center gap-1 mt-1 text-[10px] text-accent-glow">
                          <Clock size={10} /> Pending acceptance
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(conn.id, conn.member.name)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/[0.04] border border-white/[0.08] text-text-secondary hover:text-error hover:bg-error/10 hover:border-error/20 transition-all cursor-pointer"
                    >
                      Cancel Invite
                    </button>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* Connected family members */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">
              👪 Connected Family ({accepted.length})
            </h3>
            {accepted.length === 0 ? (
              <GlassCard className="p-12 text-center flex flex-col items-center justify-center">
                <Users size={48} className="text-text-muted mb-4 animate-float" />
                <h4 className="text-base font-bold text-text-primary mb-1">No family connections yet</h4>
                <p className="text-xs text-text-secondary max-w-sm">
                  Click &apos;Invite Member&apos; to connect with your caregiver, parents, children, or spouse.
                </p>
              </GlassCard>
            ) : (
              <div className="space-y-4">
                {accepted.map(conn => {
                  const isEditing = editingPermissionsConnId === conn.id
                  const formattedDate = format(parseISO(conn.created_at), 'MMMM d, yyyy')

                  return (
                    <GlassCard key={conn.id} className="p-5 border border-white/[0.08] relative overflow-hidden bg-white/[0.01]">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        {/* Member Info */}
                        <div className="flex items-center gap-4">
                          <Avatar name={conn.member.name} src={conn.member.avatar_url} size={48} />
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-base font-bold text-text-primary">{conn.member.name}</h4>
                              <span className="px-2 py-0.5 rounded-full text-[9px] uppercase tracking-wider bg-accent-primary/10 text-accent-glow font-bold">
                                {conn.member.user_type}
                              </span>
                            </div>
                            <p className="text-xs text-text-secondary">{conn.member.email}</p>
                            <p className="text-[10px] text-text-muted mt-1">
                              Connected since {formattedDate} {conn.relationship ? `· Relation: ${conn.relationship}` : ''}
                            </p>
                          </div>
                        </div>

                        {/* Member controls */}
                        <div className="flex items-center gap-2.5 sm:self-auto self-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewSharedData(conn.member)}
                            className="gap-1.5 cursor-pointer text-xs h-9"
                          >
                            <Eye size={14} />
                            View Shared
                          </Button>
                          <Button
                            variant={isEditing ? 'primary' : 'ghost'}
                            size="sm"
                            onClick={() => setEditingPermissionsConnId(isEditing ? null : conn.id)}
                            className="gap-1.5 cursor-pointer text-xs h-9"
                          >
                            <Settings2 size={14} />
                            Share Settings
                          </Button>
                          <button
                            onClick={() => handleRemove(conn.id, conn.member.name)}
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-text-secondary hover:text-error hover:bg-error/10 hover:border-error/20 border border-white/[0.08] transition-all shrink-0 cursor-pointer"
                            title="Remove Connection"
                            aria-label="Remove Connection"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      {/* Sharing toggles card panel */}
                      {isEditing && (
                        <div className="mt-5 border-t border-white/[0.06] pt-5 space-y-4 animate-fadeIn">
                          <div>
                            <h5 className="text-xs font-semibold text-text-primary uppercase tracking-wider mb-1">
                              Choose what you share with {conn.member.name}
                            </h5>
                            <p className="text-[10px] text-text-muted">
                              Adjust permissions in real-time. Unselected categories will block access instantly.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                              <div className="flex items-center gap-2">
                                <Calendar size={15} className="text-module-routines shrink-0" />
                                <span className="text-xs font-medium text-text-secondary">Routines</span>
                              </div>
                              <Toggle
                                checked={conn.outgoingPermissions.share_routines}
                                onChange={(val) => handleTogglePermission(conn.id, 'share_routines', val)}
                              />
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                              <div className="flex items-center gap-2">
                                <Pill size={15} className="text-amber-400 shrink-0" />
                                <span className="text-xs font-medium text-text-secondary">Medicines</span>
                              </div>
                              <Toggle
                                checked={conn.outgoingPermissions.share_medicines}
                                onChange={(val) => handleTogglePermission(conn.id, 'share_medicines', val)}
                              />
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                              <div className="flex items-center gap-2">
                                <Shield size={15} className="text-error shrink-0" />
                                <span className="text-xs font-medium text-text-secondary">Emergency Contacts</span>
                              </div>
                              <Toggle
                                checked={conn.outgoingPermissions.share_emergency}
                                onChange={(val) => handleTogglePermission(conn.id, 'share_emergency', val)}
                              />
                            </div>

                            <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                              <div className="flex items-center gap-2">
                                <Award size={15} className="text-info shrink-0" />
                                <span className="text-xs font-medium text-text-secondary">Goals</span>
                              </div>
                              <Toggle
                                checked={conn.outgoingPermissions.share_goals}
                                onChange={(val) => handleTogglePermission(conn.id, 'share_goals', val)}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </GlassCard>
                  )
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* Invite Modal dialog */}
      <Modal
        isOpen={isInviteOpen}
        onClose={() => {
          setIsInviteOpen(false)
          setInviteEmail('')
          setInviteRelation('')
        }}
        title="Invite Family Member"
        description="Share safety metrics, daily routines, and medical schedules."
      >
        <form onSubmit={handleInvite} className="space-y-4 pt-2">
          <Input
            label="Email Address"
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="registered-family-email@domain.com"
            required
            autoFocus
          />
          <Input
            label="Relationship / Role (Optional)"
            type="text"
            value={inviteRelation}
            onChange={(e) => setInviteRelation(e.target.value)}
            placeholder="e.g. Caregiver, Daughter, Son, Spouse"
            maxLength={50}
          />
          <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.06]">
            <Button
              variant="ghost"
              type="button"
              onClick={() => {
                setIsInviteOpen(false)
                setInviteEmail('')
                setInviteRelation('')
              }}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              isLoading={inviting}
              disabled={inviting || !inviteEmail.trim()}
              className="cursor-pointer"
            >
              Send Invite
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Shared Data Modal Dialog */}
      <Modal
        isOpen={viewingMember !== null}
        onClose={() => {
          setViewingMember(null)
          setSharedData(null)
        }}
        title={viewingMember ? `Shared Info: ${viewingMember.name}` : ''}
        maxWidth="max-w-2xl"
      >
        {loadingSharedData ? (
          <div className="py-12 flex flex-col items-center justify-center gap-3">
            <span className="w-8 h-8 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-text-secondary">Fetching shared logs…</span>
          </div>
        ) : sharedData ? (
          <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
            {/* Note if Elder */}
            {viewingMember?.user_type === 'elder' && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-accent-primary/5 border border-accent-primary/10 text-text-secondary text-xs">
                <Info size={16} className="text-accent-glow shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-text-primary">Elder Profile View:</span> This panel aggregates live care details shared by your family senior.
                </div>
              </div>
            )}

            {/* Medicines List */}
            {sharedData.medicines !== null && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
                  <Pill size={14} className="text-amber-400" />
                  Medicines ({sharedData.medicines.length})
                </h4>
                {sharedData.medicines.length === 0 ? (
                  <p className="text-xs text-text-muted pl-5 italic">No medicine reminders logs shared or scheduled for today.</p>
                ) : (
                  <div className="space-y-1.5 pl-5">
                    {sharedData.medicines.map((med: Routine) => (
                      <div key={med.id} className="flex justify-between items-center text-xs py-1.5 border-b border-white/[0.04]">
                        <span className="font-medium text-text-primary">{med.title}</span>
                        <div className="text-[10px] text-text-secondary flex items-center gap-1">
                          <Clock size={10} />
                          <span>{med.reminder_time ? med.reminder_time.slice(0, 5) : 'Anytime'} · Due: {med.next_due}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Routines List */}
            {sharedData.routines !== null && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
                  <Calendar size={14} className="text-module-routines" />
                  Routines ({sharedData.routines.length})
                </h4>
                {sharedData.routines.length === 0 ? (
                  <p className="text-xs text-text-muted pl-5 italic">No active routines shared.</p>
                ) : (
                  <div className="space-y-1.5 pl-5">
                    {sharedData.routines.map((routine: Routine) => (
                      <div key={routine.id} className="flex justify-between items-center text-xs py-1.5 border-b border-white/[0.04]">
                        <span className="font-medium text-text-primary">{routine.title}</span>
                        <span className="text-[9px] uppercase tracking-wider font-semibold text-text-secondary bg-white/[0.05] px-1.5 py-0.5 rounded-full border border-white/[0.06]">
                          {routine.frequency}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Goals List */}
            {sharedData.goals !== null && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
                  <Award size={14} className="text-info" />
                  Goals ({sharedData.goals.length})
                </h4>
                {sharedData.goals.length === 0 ? (
                  <p className="text-xs text-text-muted pl-5 italic">No active goals shared.</p>
                ) : (
                  <div className="space-y-1.5 pl-5">
                    {sharedData.goals.map((goal: Goal) => (
                      <div key={goal.id} className="text-xs py-1.5 border-b border-white/[0.04]">
                        <p className="font-medium text-text-primary">{goal.title}</p>
                        {goal.description && <p className="text-[10px] text-text-secondary mt-0.5">{goal.description}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Emergency Info */}
            {sharedData.emergency !== null && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary flex items-center gap-1.5 border-b border-white/[0.06] pb-1.5">
                  <Shield size={14} className="text-error" />
                  Emergency & Medical Information
                </h4>
                {sharedData.emergency ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-5">
                    <div>
                      <p className="text-[10px] text-text-muted uppercase">Blood Group</p>
                      <p className="text-sm font-semibold text-text-primary">{sharedData.emergency.blood_group || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-text-muted uppercase">Primary Doctor</p>
                      <p className="text-sm font-semibold text-text-primary">
                        {sharedData.emergency.doctor_name || 'None'}{' '}
                        {sharedData.emergency.doctor_phone && <span className="text-xs font-normal text-text-secondary">({sharedData.emergency.doctor_phone})</span>}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-text-muted uppercase">Emergency Contact</p>
                      <p className="text-sm font-semibold text-text-primary">
                        {sharedData.emergency.emergency_contact_name || 'None'}{' '}
                        {sharedData.emergency.emergency_contact_phone && <span className="text-xs font-normal text-text-secondary">({sharedData.emergency.emergency_contact_phone})</span>}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-text-muted uppercase">Allergies / Medical Notes</p>
                      <p className="text-xs text-text-secondary">{sharedData.emergency.medical_notes || 'No allergies recorded.'}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-text-muted pl-5 italic">No medical info logged.</p>
                )}
              </div>
            )}

            {/* If all is null/unshared */}
            {sharedData.routines === null && sharedData.medicines === null && sharedData.emergency === null && sharedData.goals === null && (
              <div className="py-8 text-center text-xs text-text-muted">
                {viewingMember?.name} is not sharing any details with you at the moment.
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-text-muted">
            Failed to load shared details.
          </div>
        )}
        <div className="flex justify-end pt-4 mt-5 border-t border-white/[0.06]">
          <Button
            variant="ghost"
            onClick={() => {
              setViewingMember(null)
              setSharedData(null)
            }}
            className="cursor-pointer"
          >
            Close
          </Button>
        </div>
      </Modal>
    </div>
  )
}
