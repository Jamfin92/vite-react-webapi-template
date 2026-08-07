export type StyleProfile = 'default' | 'enterprise' | 'modern'

export interface StyleProfileMeta {
  id: StyleProfile
  label: string
  description: string
  /** Representative colors for the picker swatch (light-mode primary/secondary). */
  primary: string
  secondary: string
}

export const styleProfiles: StyleProfileMeta[] = [
  {
    id: 'default',
    label: 'Default',
    description: 'Neutral monochrome',
    primary: 'oklch(0.205 0 0)',
    secondary: 'oklch(0.885 0 0)',
  },
  {
    id: 'enterprise',
    label: 'Enterprise',
    description: 'Navy and steel, squared corners',
    primary: 'oklch(0.42 0.11 255)',
    secondary: 'oklch(0.78 0.045 250)',
  },
  {
    id: 'modern',
    label: 'Modern',
    description: 'Violet and teal, rounded',
    primary: 'oklch(0.55 0.23 295)',
    secondary: 'oklch(0.75 0.12 180)',
  },
]

const PROFILE_KEY = 'style-profile'
const NIGHT_KEY = 'night-mode'

export function getStyleProfile(): StyleProfile {
  const stored = localStorage.getItem(PROFILE_KEY)
  return styleProfiles.some((p) => p.id === stored)
    ? (stored as StyleProfile)
    : 'default'
}

export function setStyleProfile(profile: StyleProfile) {
  localStorage.setItem(PROFILE_KEY, profile)
  if (profile === 'default') {
    delete document.documentElement.dataset.theme
  } else {
    document.documentElement.dataset.theme = profile
  }
}

export function getNightMode(): boolean {
  const stored = localStorage.getItem(NIGHT_KEY)
  if (stored) return stored === 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function setNightMode(night: boolean) {
  localStorage.setItem(NIGHT_KEY, night ? 'dark' : 'light')
  document.documentElement.classList.toggle('dark', night)
}
