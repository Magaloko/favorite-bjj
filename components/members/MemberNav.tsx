// components/members/MemberNav.tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, CalendarPlus, Award, BookOpen, Settings, LogOut, GraduationCap, Scale, Trophy, Timer } from 'lucide-react'
import { translations, type Lang } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/client'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'

interface NavItem {
  href: string
  label: string
  Icon: React.ElementType
}

function navItems(lang: Lang): NavItem[] {
  const t = translations[lang].nav
  return [
    { href: '/dashboard',          label: t.dashboard,              Icon: LayoutDashboard },
    { href: '/buchen',             label: 'Zum Training anmelden',  Icon: CalendarPlus },
    { href: '/mein-training',      label: 'Training',               Icon: GraduationCap },
    { href: '/timer',              label: 'Timer',                  Icon: Timer },
    { href: '/dashboard/turniere', label: 'Turniere',               Icon: Trophy },
    { href: '/bjj-rules',          label: 'BJJ Regeln',             Icon: Scale },
    { href: '/leaderboard',        label: 'Leaderboard',            Icon: Trophy },
    { href: '/gurtel',             label: t.gurtel,                 Icon: Award },
    { href: '/skills',             label: t.skills,                 Icon: BookOpen },
    { href: '/konto',              label: t.konto,                  Icon: Settings },
  ]
}

interface Props {
  userName: string
  lang?: Lang
}

export function MemberNav({ userName, lang = 'de' }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const items = navItems(lang)

  const isActive = (href: string) =>
    pathname === href || (href !== '/dashboard' && pathname.startsWith(href))

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          height: '100vh',
          width: 240,
          display: 'none',
          flexDirection: 'column',
          background: '#0a0a0a',
          borderRight: '1px solid rgba(245,245,240,0.08)',
        }}
        className="lg:flex"
        aria-label="Mitglieder Navigation"
      >
        {/* Header with avatar */}
        <div style={{ borderBottom: '1px solid rgba(245,245,240,0.08)', padding: '24px 20px' }}>
          <div style={{
            width: 44,
            height: 44,
            background: '#1e3a5f',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--f-display)',
            fontWeight: 900,
            fontSize: 18,
            color: '#f5f5f0',
            marginBottom: 12,
            textTransform: 'uppercase',
          }}>
            {userName?.slice(0, 2) ?? 'MX'}
          </div>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#dc2626', marginBottom: 4 }}>
            AXIS Member
          </p>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: '#f5f5f0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {userName}
          </p>
        </div>

        <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
          {items.map(({ href, label, Icon }) => {
            const active = isActive(href)
            const isCta = href === '/buchen'

            if (isCta) {
              return (
                <Link
                  key={href}
                  href={href}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 20px',
                    margin: '8px 12px',
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: 'var(--f-mono)',
                    textDecoration: 'none',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                    color: '#f5f5f0',
                    background: '#dc2626',
                    borderLeft: 'none',
                  }}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              )
            }

            return (
              <Link
                key={href}
                href={href}
                style={active ? {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 20px',
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: 'none',
                  color: '#f5f5f0',
                  background: 'rgba(220,38,38,0.08)',
                  borderLeft: '3px solid #dc2626',
                } : {
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '10px 20px',
                  fontSize: 13,
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: '#9a9a96',
                  background: 'transparent',
                  borderLeft: '3px solid transparent',
                }}
              >
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
        </nav>

        <div style={{ borderTop: '1px solid rgba(245,245,240,0.08)', padding: '12px 0' }}>
          <div style={{ padding: '0 12px' }}>
            <LanguageSwitcher currentLang={lang} variant="full" />
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 20px',
              fontSize: 13,
              fontWeight: 500,
              color: '#9a9a96',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              width: '100%',
              textAlign: 'left',
            }}
          >
            <LogOut size={16} />
            Abmelden
          </button>
        </div>
      </aside>

      {/* Mobile bottom tab bar */}
      <nav
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          display: 'flex',
          background: '#0a0a0a',
          borderTop: '1px solid rgba(245,245,240,0.08)',
        }}
        className="lg:hidden"
        aria-label="Mobile Navigation"
      >
        {[items[0], items[1], items[2], items[9]].map(({ href, label, Icon }) => {
          const active = isActive(href)
          const isCta = href === '/buchen'
          return (
            <Link
              key={href}
              href={href}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                padding: '12px 0',
                textDecoration: 'none',
                fontFamily: 'var(--f-mono)',
                fontSize: 9,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                background: isCta ? '#dc2626' : 'transparent',
                color: isCta ? '#f5f5f0' : active ? '#dc2626' : '#9a9a96',
              }}
            >
              <Icon size={18} />
              <span>{isCta ? 'Anmelden' : label}</span>
            </Link>
          )
        })}
        <button
          onClick={handleLogout}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
            padding: '12px 0',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'var(--f-mono)',
            fontSize: 9,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: '#9a9a96',
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </nav>
    </>
  )
}
