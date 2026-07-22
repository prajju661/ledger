'use client'

import React from 'react'
import { Bell, BellOff, Info, Check, ShieldAlert, Sparkles } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { useNotifications } from '@/components/providers/NotificationProvider'
import { cn } from '@/lib/utils'
import type { NotificationSettings } from '@/types'

export function NotificationsTab() {
  const {
    settings,
    permission,
    requestPermission,
    updateSettings,
    loading,
  } = useNotifications()

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 bg-white/5 rounded-3xl" />
        <div className="h-64 bg-white/5 rounded-3xl" />
      </div>
    )
  }

  const isGranted = permission === 'granted'
  const isDenied = permission === 'denied'

  const handleToggle = (key: keyof NotificationSettings) => {
    if (!settings) return
    const currentValue = settings[key] as boolean
    void updateSettings({ [key]: !currentValue })
  }

  const TOGGLES = [
    {
      key: 'routines_enabled' as const,
      title: 'Routine Reminders',
      description: 'Get notified for active routines at their scheduled times.',
      icon: '⏰',
    },
    {
      key: 'homework_enabled' as const,
      title: 'Homework Reminders',
      description: 'Get notified for school assignments due today.',
      icon: '📝',
    },
    {
      key: 'goals_enabled' as const,
      title: 'Goal Planner Reminders',
      description: 'Receive motivational milestones & planner alerts.',
      icon: '🎯',
    },
    {
      key: 'medications_enabled' as const,
      title: 'Medication Reminders',
      description: 'Get alerts for daily pill schedules (elder dashboard).',
      icon: '💊',
    },
    {
      key: 'meetings_enabled' as const,
      title: 'Meeting & Sync Reminders',
      description: 'Get notified 10 minutes before upcoming meetings start.',
      icon: '💼',
    },
    {
      key: 'shopping_enabled' as const,
      title: 'Shopping List Reminders',
      description: 'Get morning alerts if there are unpurchased items.',
      icon: '🛒',
    },
    {
      key: 'meals_enabled' as const,
      title: 'Meal Planner Reminders',
      description: 'Receive meal schedule notices at standard meal times.',
      icon: '🍳',
    },
    {
      key: 'emergency_enabled' as const,
      title: 'Emergency Contact Reminders',
      description: 'Get alerts for emergency configurations & active warnings.',
      icon: '🚨',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Permission Status Header */}
      <GlassCard
        className={cn(
          'p-5 border transition-all duration-300 relative overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4',
          isGranted
            ? 'border-emerald-500/20 bg-emerald-500/5'
            : isDenied
            ? 'border-red-500/20 bg-red-500/5'
            : 'border-white/[0.08] bg-white/[0.02]'
        )}
      >
        <div className="flex items-start gap-4">
          <div
            className={cn(
              'p-3 rounded-2xl shrink-0',
              isGranted
                ? 'bg-emerald-500/10 text-emerald-400'
                : isDenied
                ? 'bg-red-500/10 text-red-400'
                : 'bg-white/10 text-text-secondary'
            )}
          >
            {isGranted ? <Bell size={24} /> : <BellOff size={24} />}
          </div>
          <div>
            <h3 className="text-base font-bold text-text-primary">
              {isGranted
                ? 'Browser Notifications Active'
                : isDenied
                ? 'Browser Notifications Blocked'
                : 'Browser Notifications Inactive'}
            </h3>
            <p className="text-xs text-text-secondary mt-1 leading-relaxed max-w-[400px]">
              {isGranted
                ? 'System alerts will pop up on your desktop even if the dashboard is running in the background.'
                : isDenied
                ? 'Notifications are blocked. Please click the site settings lock icon in your URL bar and reset notification permissions.'
                : 'Enable notifications to stay on top of schedules, homework deadlines, meetings, and emergency contacts.'}
            </p>
          </div>
        </div>
        {!isGranted && !isDenied && (
          <Button
            onClick={requestPermission}
            className="rounded-xl font-bold text-xs tracking-wide py-2 px-4 bg-accent-primary hover:bg-accent-primary-hover text-white shadow-lg shadow-accent-primary/20 sm:self-center shrink-0 self-start"
          >
            <Sparkles size={14} className="mr-1 inline-block" /> Request Permission
          </Button>
        )}
      </GlassCard>

      {/* Fallback Warning Block */}
      {!isGranted && (
        <div className="p-4 rounded-2xl bg-white/[0.02] border border-dashed border-white/10 flex items-start gap-3">
          <Info size={16} className="text-text-muted shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed text-text-muted">
            <span className="font-semibold text-text-secondary">In-App Fallback Active:</span> Since browser notifications are not allowed or supported, reminders will show up as elegant in-app alert toasts in the corner of your screen while using the application.
          </p>
        </div>
      )}

      {/* Toggle Reminders Section */}
      <GlassCard className="p-6">
        <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-5 flex items-center gap-2">
          Toggle Notifications
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOGGLES.map((t) => {
            const enabled = settings ? (settings[t.key] as boolean) : true
            return (
              <div
                key={t.key}
                onClick={() => handleToggle(t.key)}
                className={cn(
                  'flex items-start justify-between p-4 rounded-2xl border transition-all duration-200 cursor-pointer select-none',
                  enabled
                    ? 'bg-white/[0.03] border-white/[0.12] hover:bg-white/[0.05]'
                    : 'bg-white/[0.01] border-white/[0.04] opacity-60 hover:opacity-80'
                )}
              >
                <div className="flex items-start gap-3.5 pr-2">
                  <span className="text-2xl shrink-0 leading-none mt-0.5">{t.icon}</span>
                  <div>
                    <h4 className="text-sm font-bold text-text-primary">{t.title}</h4>
                    <p className="text-[11px] text-text-muted mt-1 leading-relaxed">{t.description}</p>
                  </div>
                </div>

                {/* Custom Toggle Switch */}
                <button
                  type="button"
                  aria-label={`Toggle ${t.title}`}
                  className={cn(
                    'w-9 h-5 rounded-full flex items-center p-0.5 transition-colors duration-300 relative focus:outline-none focus:ring-1 focus:ring-accent-primary shrink-0',
                    enabled ? 'bg-accent-primary' : 'bg-white/10'
                  )}
                >
                  <span
                    className={cn(
                      'w-4 h-4 bg-white rounded-full shadow transition-transform duration-300',
                      enabled ? 'translate-x-4' : 'translate-x-0'
                    )}
                  />
                </button>
              </div>
            )
          })}
        </div>
      </GlassCard>
    </div>
  )
}
