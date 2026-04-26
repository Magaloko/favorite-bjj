import { Code2, Palette, BarChart3 } from 'lucide-react'
import { type Lang } from '@/lib/i18n'
import { ownerNavConfig } from './owner'
import type { NavConfig } from '../types'

export function developerNavConfig(lang: Lang): NavConfig {
  const base = ownerNavConfig(lang)
  return {
    sections: [
      ...base.sections,
      {
        label: 'Developer',
        items: [
          { key: 'admin-developer',       label: 'Developer Panel',      Icon: Code2,     href: '/admin/developer',            accentOverride: true },
          { key: 'admin-developer-theme', label: 'Website-Theme',        Icon: Palette,   href: '/admin/developer/theme',      accentOverride: true },
          { key: 'admin-mitg-dashboard',  label: 'Mitglieder-Dashboard', Icon: BarChart3, href: '/admin/developer/membership', accentOverride: true },
        ],
      },
    ],
    mobileTabKeys: base.mobileTabKeys,
  }
}
