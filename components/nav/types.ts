// components/nav/types.ts
import type React from 'react'
import type { LucideIcon } from 'lucide-react'

export type AdminRole = 'coach' | 'owner' | 'developer'

export interface NavSubItem {
  label: string
  href: string
  badge?: number
}

export interface NavItem {
  key: string
  label: string
  Icon: LucideIcon
  href: string
  accentOverride?: boolean   // render with role accent even when not active (dev items)
  badge?: number | React.ReactNode
  items?: NavSubItem[]
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export interface NavConfig {
  sections: NavSection[]
  /** Keys shown in the mobile bottom bar (max 4; owner gets 3 + Mehr) */
  mobileTabKeys: string[]
}
