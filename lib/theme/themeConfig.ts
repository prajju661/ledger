import type { UserType } from '@/types'

export interface ThemeColors {
  primary: string      // Primary theme color (hex)
  secondary: string    // Secondary theme gradient end color
  accent: string       // Accent highlights color
  glow: string         // Glow highlight color
  primaryRGB: string   // RGB formatted color (e.g. "99, 102, 241")
  secondaryRGB: string // RGB formatted color
}

export interface ThemeStyles {
  radiusCard: string   // card border radius
  radiusButton: string // button border radius
  borderOpacity: string
  fontSizeScale: string
}

export interface ThemeConfig {
  userType: UserType
  name: string
  emoji: string
  colors: ThemeColors
  styles: ThemeStyles
}

export const themeConfig: Record<UserType, ThemeConfig> = {
  child: {
    userType: 'child',
    name: 'Child',
    emoji: '👶',
    colors: {
      primary: '#0ea5e9',      // Sky 500
      secondary: '#38bdf8',    // Sky 400
      accent: '#eab308',       // Yellow 500
      glow: '#fef08a',         // Yellow 200
      primaryRGB: '14, 165, 233',
      secondaryRGB: '56, 189, 248',
    },
    styles: {
      radiusCard: '24px',
      radiusButton: '16px',
      borderOpacity: '0.12',
      fontSizeScale: '1.0',
    },
  },
  professional: {
    userType: 'professional',
    name: 'Professional',
    emoji: '💼',
    colors: {
      primary: '#6366f1',      // Indigo 500
      secondary: '#8b5cf6',    // Violet 500
      accent: '#64748b',       // Slate 500
      glow: '#cbd5e1',         // Slate 300
      primaryRGB: '99, 102, 241',
      secondaryRGB: '139, 92, 246',
    },
    styles: {
      radiusCard: '16px',
      radiusButton: '12px',
      borderOpacity: '0.08',
      fontSizeScale: '1.0',
    },
  },
  homemaker: {
    userType: 'homemaker',
    name: 'Homemaker',
    emoji: '🏠',
    colors: {
      primary: '#10b981',      // Emerald 500
      secondary: '#34d399',    // Emerald 400
      accent: '#f97316',       // Orange 500
      glow: '#fed7aa',         // Orange 200
      primaryRGB: '16, 185, 129',
      secondaryRGB: '52, 211, 153',
    },
    styles: {
      radiusCard: '20px',
      radiusButton: '14px',
      borderOpacity: '0.10',
      fontSizeScale: '1.0',
    },
  },
  elder: {
    userType: 'elder',
    name: 'Elder',
    emoji: '❤️',
    colors: {
      primary: '#a855f7',      // Purple 500
      secondary: '#ec4899',    // Pink 500
      accent: '#f43f5e',       // Rose 500
      glow: '#fecdd3',         // Rose 200
      primaryRGB: '168, 85, 247',
      secondaryRGB: '236, 72, 153',
    },
    styles: {
      radiusCard: '8px',
      radiusButton: '6px',
      borderOpacity: '0.24',
      fontSizeScale: '1.15',
    },
  },
}
