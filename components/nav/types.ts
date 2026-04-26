// components/nav/types.ts
import type { LucideIcon } from 'lucide-react'

export type AdminRole = 'coach' | 'owner' | 'developer'

export interface NavItem {
  key: string
  label: string
  Icon: LucideIcon
  href: string
  accentOverride?: boolean   // render with role accent even when not active (dev items)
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
