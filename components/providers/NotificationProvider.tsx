'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import type { NotificationSettings } from '@/types'

interface NotificationContextType {
  settings: NotificationSettings | null
  permission: NotificationPermission
  requestPermission: () => Promise<NotificationPermission>
  updateSettings: (newSettings: Partial<NotificationSettings>) => Promise<boolean>
  loading: boolean
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<NotificationSettings | null>(null)
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [loading, setLoading] = useState(true)

  // 1. Initial Permission Check & Service Worker Registration
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ('Notification' in window) {
        setPermission(Notification.permission)
      }

      if ('serviceWorker' in navigator) {
        navigator.serviceWorker
          .register('/sw.js')
          .then((reg) => {
            console.log('[SW] Service Worker registered:', reg.scope)
          })
          .catch((err) => {
            console.error('[SW] Service Worker registration failed:', err)
          })
      }
    }
  }, [])

  // 2. Fetch User Notification Toggles
  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/notifications/settings')
      const json = await res.json() as { data?: NotificationSettings; error?: string }
      if (res.ok && json.data) {
        setSettings(json.data)
      }
    } catch (err) {
      console.error('Error loading notification settings:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchSettings()
  }, [])

  // 3. Request Permission handler
  const requestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      toast.error('Browser notifications are not supported.')
      return 'denied' as NotificationPermission
    }

    try {
      const result = await Notification.requestPermission()
      setPermission(result)
      if (result === 'granted') {
        toast.success('System notifications enabled successfully!')
      } else if (result === 'denied') {
        toast.error('System notifications are blocked. Check browser settings.')
      }
      return result
    } catch (err) {
      console.error('Error requesting notification permission:', err)
      return 'default' as NotificationPermission
    }
  }

  // 4. Update Database Settings Toggles
  const updateSettings = async (updates: Partial<NotificationSettings>) => {
    if (!settings) return false
    const nextSettings = { ...settings, ...updates }
    setSettings(nextSettings) // Optimistic update

    try {
      const res = await fetch('/api/notifications/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })
      const json = await res.json() as { data?: NotificationSettings; error?: string }
      if (res.ok && json.data) {
        setSettings(json.data)
        toast.success('Notification settings saved.')
        return true
      } else {
        throw new Error(json.error || 'Failed to save.')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save settings.'
      toast.error(msg)
      void fetchSettings() // Rollback
      return false
    }
  }

  // Helper: Get local Date string in YYYY-MM-DD format
  const getLocalDateString = () => {
    const d = new Date()
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }

  // 5. Periodic due notifications checker trigger
  useEffect(() => {
    if (!settings) return

    const triggerAlert = (id: string, title: string, body: string, type: string) => {
      const storageKey = 'lifeledger_notified_reminders'
      const notified = JSON.parse(localStorage.getItem(storageKey) || '{}') as Record<string, string>
      const todayStr = new Date().toDateString()

      // Prevent duplicate notification today for the same reminder item
      if (notified[id] === todayStr) {
        return
      }

      // Record in localStorage immediately to avoid race conditions
      notified[id] = todayStr
      localStorage.setItem(storageKey, JSON.stringify(notified))

      // Trigger actual notification
      if (Notification.permission === 'granted') {
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
          // Send message to Service Worker so it runs outside page context
          navigator.serviceWorker.controller.postMessage({
            type: 'SHOW_NOTIFICATION',
            title,
            body,
            tag: `lifeledger-${type}-${id}`,
          })
          return
        } else {
          // Fallback to client-side native notification
          try {
            new Notification(title, { body, icon: '/favicon.ico' })
            return
          } catch (e) {
            console.warn('Native notification failed, falling back to toast', e)
          }
        }
      }

      // Graceful fallback to toast
      toast(body, {
        icon: '🔔',
        duration: 8000,
        position: 'top-right',
      })
    }

    const checkDueReminders = async () => {
      const localDate = getLocalDateString()
      try {
        const res = await fetch(`/api/notifications/due?localDate=${localDate}`)
        if (!res.ok) return
        const json = await res.json() as {
          data?: {
            reminders: {
              routines: Array<{ id: string; title: string; reminder_time?: string | null }>
              medications: Array<{ id: string; name: string; reminder_time: string; dosage: string }>
              meetings: Array<{ id: string; title: string; time: string }>
              homework: Array<{ id: string; title: string; subject: string }>
              shopping: Array<{ id: string; name: string }>
              meals: Array<{ id: string; title: string; day: string; meal_type: string }>
            }
          }
        }

        if (!json.data?.reminders) return

        const reminders = json.data.reminders
        const now = new Date()
        const nowHour = String(now.getHours()).padStart(2, '0')
        const nowMin = String(now.getMinutes()).padStart(2, '0')
        const nowTimeStr = `${nowHour}:${nowMin}` // HH:MM local time

        // A. Check routines due now
        if (settings.routines_enabled) {
          reminders.routines.forEach((routine) => {
            if (routine.reminder_time === nowTimeStr) {
              triggerAlert(
                `routine-${routine.id}`,
                '🔔 Routine Reminder',
                `Time for your routine: "${routine.title}"`,
                'routine'
              )
            }
          })
        }

        // B. Check medications due now
        if (settings.medications_enabled) {
          reminders.medications.forEach((med) => {
            if (med.reminder_time === nowTimeStr) {
              triggerAlert(
                `medication-${med.id}`,
                '💊 Take Medication',
                `Time to take: ${med.name} (${med.dosage})`,
                'medication'
              )
            }
          })
        }

        // C. Check meetings starting in exactly 10 minutes
        if (settings.meetings_enabled) {
          reminders.meetings.forEach((meeting) => {
            // Compare time differences in minutes
            const [meetHour, meetMin] = meeting.time.split(':').map(Number)
            const meetDate = new Date()
            meetDate.setHours(meetHour, meetMin, 0, 0)

            const diffMs = meetDate.getTime() - now.getTime()
            const diffMin = Math.round(diffMs / 60000)

            if (diffMin > 0 && diffMin <= 10) {
              triggerAlert(
                `meeting-${meeting.id}`,
                '💼 Upcoming Meeting',
                `"${meeting.title}" starts in ${diffMin} minutes!`,
                'meeting'
              )
            }
          })
        }

        // D. Check homework due today
        if (settings.homework_enabled) {
          // Homework warnings are shown in the morning hour (e.g. at 09:00 AM or when first loaded)
          reminders.homework.forEach((hw) => {
            triggerAlert(
              `homework-${hw.id}`,
              '📝 Homework Reminder',
              `Assignment due today: "${hw.title}" for ${hw.subject}`,
              'homework'
            )
          })
        }

        // E. Check shopping list items due today (morning summary)
        if (settings.shopping_enabled && reminders.shopping.length > 0 && nowHour === '09') {
          triggerAlert(
            `shopping-summary-${localDate}`,
            '🛒 Shopping List Reminder',
            `You have ${reminders.shopping.length} items remaining on your shopping list!`,
            'shopping'
          )
        }

        // F. Meal planners notification (e.g. at standard meal check hours)
        if (settings.meals_enabled) {
          // Map local day of week
          const daysMap = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
          const currentDayStr = daysMap[now.getDay()]

          reminders.meals.forEach((meal) => {
            if (meal.day === currentDayStr) {
              // Trigger prompts at typical timeframes
              // Breakfast: 08:00, Lunch: 12:30, Dinner: 19:00
              const isBreakfast = meal.meal_type === 'breakfast' && nowHour === '08' && nowMin === '00'
              const isLunch = meal.meal_type === 'lunch' && nowHour === '12' && nowMin === '30'
              const isDinner = meal.meal_type === 'dinner' && nowHour === '19' && nowMin === '00'

              if (isBreakfast || isLunch || isDinner) {
                triggerAlert(
                  `meal-${meal.id}`,
                  '🍳 Meal Plan Reminder',
                  `Scheduled for ${meal.meal_type}: "${meal.title}"`,
                  'meal'
                )
              }
            }
          })
        }
      } catch (err) {
        console.error('Error checking due reminders:', err)
      }
    }

    // Run checker immediately once loaded, then sync every 30 seconds
    void checkDueReminders()
    const timer = setInterval(() => {
      void checkDueReminders()
    }, 30000)

    return () => clearInterval(timer)
  }, [settings])

  return (
    <NotificationContext.Provider
      value={{
        settings,
        permission,
        requestPermission,
        updateSettings,
        loading,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider')
  }
  return context
}
