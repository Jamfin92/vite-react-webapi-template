import type { ComponentType } from 'react'
import { GuidePage } from '@/pages/guide-page'
import { CarouselPage } from '@/pages/carousel-page'
import { FormPage } from '@/pages/form-page'
import { PaginationPage } from '@/pages/pagination-page'
import { DosDontsPage } from '@/pages/dos-donts-page'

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
  { path: '/carousel', label: 'Carousel', Component: CarouselPage },
  { path: '/form', label: 'Form', Component: FormPage },
  { path: '/pagination', label: 'Pagination', Component: PaginationPage },
  { path: '/dos-donts', label: "Dos & Don'ts", Component: DosDontsPage },
]
