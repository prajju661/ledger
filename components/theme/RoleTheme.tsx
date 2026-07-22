'use client'

import React from 'react'
import { useTheme } from '@/lib/theme/ThemeProvider'

export function RoleIllustration({ className }: { className?: string }) {
  const { userType } = useTheme()

  switch (userType) {
    case 'child':
      return (
        <svg className={className} width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Playful star and academic geometric blocks */}
          <path d="M60 15L65.5 32H82L68.5 42L73.5 58L60 48L46.5 58L51.5 42L38 32H54.5L60 15Z" fill="url(#child-star)" />
          <circle cx="34" cy="74" r="16" fill="var(--theme-accent-primary)" opacity="0.6" />
          <rect x="74" y="66" width="28" height="28" rx="8" fill="var(--theme-accent-color)" opacity="0.6" transform="rotate(15 74 66)" />
          <defs>
            <linearGradient id="child-star" x1="38" y1="15" x2="82" y2="58" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--theme-accent-color)" />
              <stop offset="1" stopColor="var(--theme-accent-secondary)" />
            </linearGradient>
          </defs>
        </svg>
      )
    case 'professional':
      return (
        <svg className={className} width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Clean minimal productivity chart grids */}
          <rect x="25" y="45" width="16" height="40" rx="3" fill="var(--theme-accent-primary)" opacity="0.8" />
          <rect x="52" y="30" width="16" height="55" rx="3" fill="var(--theme-accent-secondary)" opacity="0.8" />
          <rect x="79" y="55" width="16" height="30" rx="3" fill="var(--theme-accent-color)" opacity="0.6" />
          <line x1="20" y1="90" x2="100" y2="90" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
        </svg>
      )
    case 'homemaker':
      return (
        <svg className={className} width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Cozy outline of a house and warm plant elements */}
          <path d="M60 25L30 52V92H90V52L60 25Z" stroke="var(--theme-accent-primary)" strokeWidth="2" fill="var(--theme-accent-primary)" fillOpacity="0.1" />
          <path d="M50 92V68H70V92" stroke="var(--theme-accent-primary)" strokeWidth="2" fill="var(--theme-accent-primary)" fillOpacity="0.15" />
          <circle cx="60" cy="46" r="8" fill="var(--theme-accent-color)" opacity="0.4" />
          <path d="M38 92C38 82 46 82 46 92" stroke="var(--theme-accent-color)" strokeWidth="2" />
        </svg>
      )
    case 'elder':
      return (
        <svg className={className} width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Accessible health heart + heartbeat/pulse graphic */}
          <path d="M60 88C60 88 28 68 28 45C28 32 38 22 50 22C57 22 60 27 60 27C60 27 63 22 70 22C82 22 92 32 92 45C92 68 60 88 60 88Z" fill="var(--theme-accent-primary)" opacity="0.25" stroke="var(--theme-accent-primary)" strokeWidth="3" />
          <path d="M18 64H38L46 44L54 78L62 58L70 64H102" stroke="var(--theme-accent-color)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    default:
      return null
  }
}

interface RoleThemeProps {
  children?: React.ReactNode
  fallback?: React.ReactNode
  showFor?: 'child' | 'professional' | 'homemaker' | 'elder'
}

export function RoleTheme({ children, fallback = null, showFor }: RoleThemeProps) {
  const { userType } = useTheme()

  if (showFor && userType !== showFor) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
