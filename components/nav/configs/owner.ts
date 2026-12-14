import {
  LayoutDashboard, CheckSquare, CalendarDays, Users, Award,
  FileText, Megaphone, BookOpen, GraduationCap,
  MonitorPlay, Building2, Settings, ClipboardList,
  UsersRound, FileUp, Timer, Euro,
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
      label: s.training,
      items: [
        { key: 'admin-dashboard', label: n.dashboard,  Icon: LayoutDashboard, href: '/admin/dashboard' },
        { key: 'admin-checkin',   label: n.checkin,    Icon: CheckSquare,     href: '/admin/checkin' },
        { key: 'admin-klassen',   label: n.klassen,    Icon: CalendarDays,    href: '/admin/klassen' },
        { key: 'admin-curriculum',label: n.curriculum, Icon: GraduationCap,   href: '/admin/curriculum' },
        { key: 'admin-timer',     label: 'Timer',      Icon: Timer,           href: '/timer' },
      ],
    })
    sections.push({
      label: s.mitglieder,
      items: [
        { key: 'admin-mitglieder', label: n.mitglieder, Icon: Users,      href: '/admin/mitglieder' },
        { key: 'admin-zahlungen',  label: 'Zahlungen',  Icon: Euro,       href: '/admin/zahlungen' },
        { key: 'admin-gruppen',    label: 'Gruppen',    Icon: UsersRound, href: '/admin/gruppen' },
        { key: 'admin-guertel',    label: n.guertel,    Icon: Award,      href: '/admin/guertel' },
      ],
    })
    sections.push({
      label: s.content,
      items: [
        { key: 'admin-blog',  label: n.blog,  Icon: BookOpen,   href: '/admin/blog' },
        { key: 'admin-hero',  label: n.hero,  Icon: MonitorPlay, href: '/admin/hero' },
      ],
    })
    sections.push({
      label: s.verwaltung,
      items: [
        { key: 'admin-gym',        label: n.gym,            Icon: Building2, href: '/admin/gym' },
        { key: 'admin-einstellungen', label: n.einstellungen, Icon: Settings, href: '/admin/einstellungen' },
        { key: 'admin-berichte',   label: n.berichte,       Icon: FileText,  href: '/admin/berichte' },
        { key: 'admin-broadcast',  label: 'Nachrichten',    Icon: Megaphone, href: '/admin/broadcast' },
        { key: 'admin-leads',      label: n.leads,          Icon: ClipboardList, href: '/admin/leads' },
        { key: 'admin-vertrag',    label: 'Vertrag-Upload', Icon: FileUp,    href: '/admin/vertrag-upload' },
      ],
    })
  } else {
    sections.push({
      label: s.content,
      items: [
        { key: 'admin-hero',       label: n.hero,       Icon: MonitorPlay, href: '/admin/hero' },
        { key: 'admin-blog',       label: n.blog,       Icon: BookOpen,    href: '/admin/blog' },
      ],
    })
    sections.push({
      label: s.verwaltung,
      items: [
        { key: 'admin-gym',           label: n.gym,           Icon: Building2, href: '/admin/gym' },
        { key: 'admin-einstellungen', label: n.einstellungen, Icon: Settings,  href: '/admin/einstellungen' },
      ],
    })
  }

  const mobileTabKeys = gymConfig.mode === 'public-only'
    ? ['admin-gym', 'admin-einstellungen', 'admin-hero']
    : ['admin-dashboard', 'admin-mitglieder', 'admin-checkin']

  return { sections, mobileTabKeys }
}
