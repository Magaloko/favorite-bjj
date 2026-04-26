import {
  LayoutDashboard, CheckSquare, CalendarDays, Users, Award,
  ClipboardList, FileText, Megaphone, BookOpen, GraduationCap,
  MonitorPlay, Building2, Settings, ScrollText, SlidersHorizontal,
  Trophy, UsersRound, FileUp, Timer, Camera,
} from 'lucide-react'
import { translations, type Lang } from '@/lib/i18n'
import gymConfig from '@/gym.config'
import type { NavConfig } from '../types'

export function ownerNavConfig(lang: Lang): NavConfig {
  const n = translations[lang].admin.nav
  const s = translations[lang].admin.sections
  const sections: NavConfig['sections'] = []

  if (gymConfig.mode === 'full') {
    sections.push({
      label: s.ops,
      items: [
        { key: 'admin-dashboard', label: n.dashboard, Icon: LayoutDashboard, href: '/admin/dashboard' },
        { key: 'admin-checkin',   label: n.checkin,   Icon: CheckSquare,     href: '/admin/checkin' },
        { key: 'admin-klassen',   label: n.klassen,   Icon: CalendarDays,    href: '/admin/klassen' },
        { key: 'admin-turniere',  label: n.turniere,  Icon: Trophy,          href: '/admin/turniere' },
        // Items without i18n keys — match original AdminNav.tsx behaviour
        { key: 'admin-timer',     label: 'Timer',     Icon: Timer,           href: '/timer' },
      ],
    })
    sections.push({
      label: s.mitglieder,
      items: [
        { key: 'admin-mitglieder', label: n.mitglieder,    Icon: Users,         href: '/admin/mitglieder' },
        { key: 'admin-gruppen',    label: 'Gruppen',        Icon: UsersRound,    href: '/admin/gruppen' },
        { key: 'admin-guertel',    label: n.guertel,        Icon: Award,         href: '/admin/guertel' },
        { key: 'admin-leads',      label: n.leads,          Icon: ClipboardList, href: '/admin/leads' },
        { key: 'admin-vertrag',    label: 'Vertrag-Upload', Icon: FileUp,        href: '/admin/vertrag-upload' },
      ],
    })
    sections.push({
      label: s.business,
      items: [
        { key: 'admin-berichte',  label: n.berichte,           Icon: FileText,  href: '/admin/berichte' },
        { key: 'admin-broadcast', label: 'Benachrichtigungen', Icon: Megaphone, href: '/admin/broadcast' },
      ],
    })
  }

  sections.push({
    label: s.content,
    items: [
      { key: 'admin-blog',       label: n.blog,       Icon: BookOpen,      href: '/admin/blog' },
      { key: 'admin-instagram',  label: 'Instagram',  Icon: Camera,        href: '/admin/instagram' },
      { key: 'admin-curriculum', label: n.curriculum, Icon: GraduationCap, href: '/admin/curriculum' },
      { key: 'admin-hero',       label: n.hero,       Icon: MonitorPlay,   href: '/admin/hero' },
    ],
  })

  sections.push({
    label: 'System',
    items: [
      { key: 'admin-gym',           label: n.gym,           Icon: Building2,         href: '/admin/gym' },
      { key: 'admin-einstellungen', label: n.einstellungen, Icon: Settings,          href: '/admin/einstellungen' },
      { key: 'admin-audit',         label: n.audit,         Icon: ScrollText,        href: '/admin/audit' },
      { key: 'admin-menu',          label: 'Menu anpassen', Icon: SlidersHorizontal, href: '/admin/einstellungen/menu' },
    ],
  })

  const mobileTabKeys = gymConfig.mode === 'public-only'
    ? ['admin-gym', 'admin-einstellungen', 'admin-hero']
    : ['admin-dashboard', 'admin-mitglieder', 'admin-checkin']

  return { sections, mobileTabKeys }
}
