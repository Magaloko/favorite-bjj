// components/nav/AdminShell.tsx
'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { AdminSidebar } from './AdminSidebar'
import { getRoleNavConfig } from './configs'
import type { AdminRole } from './types'
import type { NavPrefs } from '@/lib/nav/types'
import type { Lang } from '@/lib/i18n'

interface Props {
  role: AdminRole
  user: { name: string }
  lang: Lang
  navPrefs?: NavPrefs
  pendingApprovals?: number
  children: React.ReactNode
}

export function AdminShell({ role, user, lang, navPrefs, pendingApprovals, children }: Props) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('nav_collapsed') === 'true'
  })

  function handleToggle() {
    setCollapsed(prev => {
      const next = !prev
      localStorage.setItem('nav_collapsed', String(next))
      return next
    })
  }

  const config = getRoleNavConfig(role, lang)

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar
        role={role}
        config={config}
        user={user}
        lang={lang}
        navPrefs={navPrefs}
        pendingApprovals={pendingApprovals}
        collapsed={collapsed}
        onToggle={handleToggle}
      />
      <div className={cn(
        'transition-[margin-left] duration-200',
        collapsed ? 'lg:ml-14' : 'lg:ml-[220px]',
      )}>
        <main className="min-h-screen pb-20 pt-0 lg:pb-4">{children}</main>
      </div>
    </div>
  )
}
