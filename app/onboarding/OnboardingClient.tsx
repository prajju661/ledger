'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Smile, Briefcase, Home, Heart, Bot, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/Button'
import { GlassCard } from '@/components/ui/GlassCard'
import { fadeInUp, staggerContainer } from '@/lib/animations'
import type { UserType, AccentColor } from '@/types'

interface OnboardingClientProps {
  userName: string
}

interface RoleOption {
  id: UserType
  title: string
  description: string
  icon: React.ComponentType<{ className?: string; size?: number }>
  accent: AccentColor
  colorClass: string
  glowClass: string
}

const ROLES: RoleOption[] = [
  {
    id: 'child',
    title: 'Child',
    description: 'Track your belongings, homework, school routines, and chat with your AI assistant.',
    icon: Smile,
    accent: 'cyan',
    colorClass: 'text-info',
    glowClass: 'shadow-[0_0_20px_rgba(6,182,212,0.35)] bg-info/10 border-info/30',
  },
  {
    id: 'professional',
    title: 'Professional',
    description: 'Manage your busy work schedule, tasks, reminders, and daily workspace items.',
    icon: Briefcase,
    accent: 'indigo',
    colorClass: 'text-accent-primary',
    glowClass: 'shadow-[0_0_20px_rgba(99,102,241,0.35)] bg-accent-primary/10 border-accent-primary/30',
  },
  {
    id: 'homemaker',
    title: 'Homemaker',
    description: 'Organize household items, family chores, meal planning, and home routines.',
    icon: Home,
    accent: 'emerald',
    colorClass: 'text-success',
    glowClass: 'shadow-[0_0_20px_rgba(16,185,129,0.35)] bg-success/10 border-success/30',
  },
  {
    id: 'elder',
    title: 'Elder',
    description: 'Keep track of daily medications, key items, health logs, and simplify routines.',
    icon: Heart,
    accent: 'amber',
    colorClass: 'text-warning',
    glowClass: 'shadow-[0_0_20px_rgba(245,158,11,0.35)] bg-warning/10 border-warning/30',
  },
]

export function OnboardingClient({ userName }: OnboardingClientProps) {
  const router = useRouter()
  const [selectedRole, setSelectedRole] = useState<UserType | null>(null)
  const [loading, setLoading] = useState(false)

  const handleContinue = async () => {
    if (!selectedRole) return

    setLoading(true)
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_type: selectedRole }),
      })

      const json = await res.json()

      if (!res.ok || json.error) {
        toast.error(json.error ?? 'Failed to save role. Please try again.')
        return
      }

      toast.success(`Welcome to LifeLedger! Personalized dashboard created.`)
      router.push('/dashboard')
      router.refresh()
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg-surface relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent-secondary/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        className="w-full max-w-4xl flex flex-col items-center"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="text-center mb-10 max-w-2xl" variants={fadeInUp}>
          <div className="inline-flex items-center gap-2 mb-4 bg-white/[0.04] border border-white/[0.08] px-4 py-1.5 rounded-full">
            <Bot size={16} className="text-accent-primary animate-pulse-slow" />
            <span className="text-xs font-semibold text-text-secondary tracking-wide uppercase">AI Personalization</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-text-primary mb-3">
            Welcome to LifeLedger, <span className="gradient-text">{userName}</span>!
          </h1>
          <p className="text-base text-text-secondary">
            Select the profile role that matches your lifestyle. This helps our Gemini AI customize your routines, activity tracking, and life logs.
          </p>
        </motion.div>

        {/* Roles Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full mb-10"
          variants={fadeInUp}
        >
          {ROLES.map((role) => {
            const isSelected = selectedRole === role.id
            const Icon = role.icon

            return (
              <GlassCard
                key={role.id}
                accent={isSelected ? role.accent : 'none'}
                hover={!loading}
                onClick={!loading ? () => setSelectedRole(role.id) : undefined}
                className={`relative p-6 transition-all duration-300 border flex flex-col text-left h-full ${
                  isSelected
                    ? `${role.glowClass} border-transparent bg-white/[0.06] scale-[1.01]`
                    : 'border-white/[0.08] hover:border-white/[0.15] bg-white/[0.02]'
                }`}
              >
                {/* Selection Checkmark */}
                {isSelected && (
                  <div className="absolute top-4 right-4">
                    <CheckCircle className={`w-6 h-6 ${role.colorClass}`} />
                  </div>
                )}

                {/* Role Icon Container */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 border transition-all ${
                    isSelected
                      ? `${role.colorClass} border-current/25 bg-white/[0.04]`
                      : 'text-text-secondary border-white/[0.08] bg-white/[0.02]'
                  }`}
                >
                  <Icon size={24} />
                </div>

                {/* Content */}
                <h3 className="text-xl font-bold text-text-primary mb-2">
                  {role.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed flex-1">
                  {role.description}
                </p>
              </GlassCard>
            )
          })}
        </motion.div>

        {/* Action Button */}
        <motion.div className="w-full max-w-[320px] flex flex-col gap-3 text-center" variants={fadeInUp}>
          <Button
            size="lg"
            variant="primary"
            onClick={handleContinue}
            disabled={!selectedRole || loading}
            isLoading={loading}
            className="w-full"
          >
            Continue to Dashboard
          </Button>
          {!selectedRole && (
            <p className="text-xs text-text-muted">
              Select a role to enable the continue button
            </p>
          )}
        </motion.div>
      </motion.div>
    </main>
  )
}
