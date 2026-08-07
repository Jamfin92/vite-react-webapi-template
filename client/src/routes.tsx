import type { ComponentType } from 'react'
import { GuidePage } from '@/pages/guide-page'

export type AppRoute = {
  path: string
  label: string
  Component: ComponentType
}

/**
 * Single source of truth for routing. The router and the navigation menu both
 * map over this array, so adding a page here adds it everywhere — no chance of
 * a nav link and a route drifting apart.
 */
export const routes: AppRoute[] = [
  { path: '/', label: 'Guide', Component: GuidePage },
]
