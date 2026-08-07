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

export type DisplayMode = 'day' | 'noon' | 'evening' | 'night'

export interface DisplayModeMeta {
  id: DisplayMode
  label: string
  description: string
}

export const displayModes: DisplayModeMeta[] = [
  { id: 'day', label: 'Day', description: 'Full light' },
  { id: 'noon', label: 'Noon', description: 'Light, muted elements' },
  { id: 'evening', label: 'Evening', description: 'Muted, dark elements' },
  { id: 'night', label: 'Night', description: 'Full dark' },
]

const PROFILE_KEY = 'style-profile'
const MODE_KEY = 'display-mode'
const AUTO_KEY = 'display-auto'
const AUTO_DAY_KEY = 'display-auto-day'
const AUTO_NIGHT_KEY = 'display-auto-night'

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

function coerceMode(value: string | null, fallback: DisplayMode): DisplayMode {
  return displayModes.some((m) => m.id === value)
    ? (value as DisplayMode)
    : fallback
}

/** Daytime window used by auto mode: 07:00–19:00 local. */
export function isDaytime(date = new Date()): boolean {
  const hours = date.getHours()
  return hours >= 7 && hours < 19
}

export function getDisplayMode(): DisplayMode {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  return coerceMode(localStorage.getItem(MODE_KEY), prefersDark ? 'night' : 'day')
}

export function setDisplayMode(mode: DisplayMode) {
  localStorage.setItem(MODE_KEY, mode)
}

export function getAutoEnabled(): boolean {
  return localStorage.getItem(AUTO_KEY) === 'on'
}

export function setAutoEnabled(on: boolean) {
  localStorage.setItem(AUTO_KEY, on ? 'on' : 'off')
}

export function getAutoSlot(slot: 'day' | 'night'): DisplayMode {
  const key = slot === 'day' ? AUTO_DAY_KEY : AUTO_NIGHT_KEY
  return coerceMode(localStorage.getItem(key), slot === 'day' ? 'day' : 'night')
}

export function setAutoSlot(slot: 'day' | 'night', mode: DisplayMode) {
  localStorage.setItem(slot === 'day' ? AUTO_DAY_KEY : AUTO_NIGHT_KEY, mode)
}

export function resolveDisplayMode(): DisplayMode {
  if (getAutoEnabled()) return getAutoSlot(isDaytime() ? 'day' : 'night')
  return getDisplayMode()
}

/** Resolve the active mode (honoring auto) and apply it to <html>. */
export function applyResolvedMode(): DisplayMode {
  const mode = resolveDisplayMode()
  const el = document.documentElement
  el.dataset.mode = mode
  el.classList.toggle('dark', mode === 'evening' || mode === 'night')
  return mode
}
