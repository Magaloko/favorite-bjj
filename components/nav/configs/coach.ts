import {
  LayoutDashboard, CheckSquare, CalendarDays, Users, Award,
} from 'lucide-react'
import { translations, type Lang } from '@/lib/i18n'
import type { NavConfig } from '../types'

export function coachNavConfig(lang: Lang): NavConfig {
  const n = translations[lang].admin.nav
  return {
    sections: [
      {
        label: 'Training',
        items: [
          { key: 'admin-dashboard',  label: n.dashboard,  Icon: LayoutDashboard, href: '/admin/dashboard' },
          { key: 'admin-checkin',    label: n.checkin,    Icon: CheckSquare,     href: '/admin/checkin' },
          { key: 'admin-klassen',    label: n.klassen,    Icon: CalendarDays,    href: '/admin/klassen' },
          { key: 'admin-guertel',    label: n.guertel,    Icon: Award,           href: '/admin/guertel' },
          { key: 'admin-mitglieder', label: n.mitglieder, Icon: Users,           href: '/admin/mitglieder' },
        ],
      },
    ],
    mobileTabKeys: ['admin-dashboard', 'admin-checkin', 'admin-klassen', 'admin-mitglieder'],
  }
}
