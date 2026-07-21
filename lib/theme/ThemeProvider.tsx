'use client'

import React, { createContext, useContext, useEffect } from 'react'
import { themeConfig, type ThemeConfig } from './themeConfig'
import type { UserType } from '@/types'

interface ThemeContextType {
  userType: UserType
  theme: ThemeConfig
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({
  userType,
  children,
}: {
  userType: UserType
  children: React.ReactNode
}) {
  const theme = themeConfig[userType] || themeConfig.professional

  // Inject CSS variables dynamically into document root
  useEffect(() => {
    const root = document.documentElement
    
    // Primary/secondary theme colors
    root.style.setProperty('--theme-accent-primary', theme.colors.primary)
    root.style.setProperty('--theme-accent-secondary', theme.colors.secondary)
    root.style.setProperty('--theme-accent-glow', theme.colors.glow)
    root.style.setProperty('--theme-accent-color', theme.colors.accent)

    // RGB representations for transparency usage
    root.style.setProperty('--theme-accent-primary-rgb', theme.colors.primaryRGB)
    root.style.setProperty('--theme-accent-secondary-rgb', theme.colors.secondaryRGB)

    // Layout/styling overrides (dynamically adapts rounded borders)
    root.style.setProperty('--theme-radius-xl', theme.styles.radiusButton)
    root.style.setProperty('--theme-radius-2xl', theme.styles.radiusCard)
    root.style.setProperty('--theme-radius-3xl', theme.userType === 'child' ? '28px' : '24px')
    
    // Role-specific class name triggers for custom styling
    const roles: UserType[] = ['child', 'professional', 'homemaker', 'elder']
    roles.forEach((role) => {
      if (role === userType) {
        root.classList.add(`theme-${role}`)
      } else {
        root.classList.remove(`theme-${role}`)
      }
    })
  }, [userType, theme])

  return (
    <ThemeContext.Provider value={{ userType, theme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
