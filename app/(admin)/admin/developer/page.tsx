// app/(admin)/admin/developer/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isDeveloper, isOwnerLevel } from '@/lib/auth/roles'
import { getAllModules } from '@/lib/dashboard-modules'
import { getAllLandingSections } from '@/lib/landing-sections'
import { getAllNavPages } from '@/lib/nav-pages'
import { getContractUrl } from '@/lib/contract-settings'
import { getLogoUrl } from '@/lib/logo-settings'
import { ContractUrlCard } from '@/components/admin/developer/ContractUrlCard'
import { LogoUrlCard } from '@/components/admin/developer/LogoUrlCard'
import { NotificationSettingsCard } from '@/components/admin/developer/NotificationSettingsCard'
import { getNotificationSettings } from '@/lib/notification-settings.server'
import { ModuleToggleCard } from '@/components/admin/developer/ModuleToggleCard'
import { LandingSectionToggleCard } from '@/components/admin/developer/LandingSectionToggleCard'
import { NavPageToggleCard } from '@/components/admin/developer/NavPageToggleCard'
import { Code2, Globe, Layers, Users, Shield, Navigation, FileText, Bell, ImageIcon } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Developer Panel — Favorite BJJ' }

export default async function DeveloperPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .single()

  if (!isOwnerLevel(profile?.role)) redirect('/admin/dashboard')

  const [modules, landingSections, navPages, contractUrl, notificationSettings, logoUrl] = await Promise.all([
    getAllModules(),
    getAllLandingSections(),
    getAllNavPages(),
    getContractUrl(),
    getNotificationSettings(),
    getLogoUrl(),
  ])

  // Stats for the dev info card
  const { count: memberCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'member')

  const { count: coachCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'coach')

  const { count: devCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'developer' as 'member' | 'coach' | 'owner')

  const enabledCount = modules.filter(m => m.enabled).length

  return (
    <div className="p-6 sm:p-8">
      {/* ── Header ── */}
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center bg-violet-500/10">
          <Code2 size={20} className="text-violet-500" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-foreground">Developer Panel</h1>
          <p className="text-sm text-muted-foreground">Eingeloggt als {profile?.full_name ?? user.email}</p>
        </div>
      </div>

      {/* ── Info cards ── */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="border border-border bg-card p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <Users size={12} /> Mitglieder
          </div>
          <p className="font-mono text-3xl font-black text-foreground">{memberCount ?? 0}</p>
        </div>
        <div className="border border-border bg-card p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <Shield size={12} /> Coaches
          </div>
          <p className="font-mono text-3xl font-black text-foreground">{coachCount ?? 0}</p>
        </div>
        <div className="border border-border bg-card p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <Code2 size={12} /> Devs
          </div>
          <p className="font-mono text-3xl font-black text-foreground">{devCount ?? 0}</p>
        </div>
        <div className="border border-border bg-card p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <Layers size={12} /> Module aktiv
          </div>
          <p className="font-mono text-3xl font-black text-foreground">{enabledCount}</p>
        </div>
      </div>

      {/* ── Benachrichtigungen ── */}
      <div className="mb-3 flex items-center gap-2">
        <Bell size={16} className="text-yellow-500" />
        <h2 className="text-lg font-black text-foreground">Benachrichtigungen</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          Steuere Email &amp; Telegram pro Ereignistyp
        </span>
      </div>
      <div className="mb-8">
        <NotificationSettingsCard settings={notificationSettings} />
      </div>

      {/* ── Logo ── */}
      <div className="mb-3 flex items-center gap-2">
        <ImageIcon size={16} className="text-primary" />
        <h2 className="text-lg font-black text-foreground">Logo</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          URL zum Logo-Bild — überschreibt das lokale Datei-Logo
        </span>
      </div>
      <div className="mb-8">
        <LogoUrlCard logoUrl={logoUrl === '/logo.jpg' ? null : logoUrl} />
      </div>

      {/* ── Mitgliedsvertrag ── */}
      <div className="mb-3 flex items-center gap-2">
        <FileText size={16} className="text-orange-500" />
        <h2 className="text-lg font-black text-foreground">Mitgliedsvertrag</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          PDF-Link für das Anmeldeformular
        </span>
      </div>
      <div className="mb-8">
        <ContractUrlCard contractUrl={contractUrl} />
      </div>

      {/* ── Nav-Seiten ── */}
      <div className="mb-3 flex items-center gap-2">
        <Navigation size={16} className="text-blue-500" />
        <h2 className="text-lg font-black text-foreground">Nav-Seiten</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          Seiten in der öffentlichen Navigation ein-/ausblenden
        </span>
      </div>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {navPages.map(page => (
          <NavPageToggleCard key={page.key} page={page} />
        ))}
      </div>

      {/* ── Landing Page Sections ── */}
      <div className="mb-3 flex items-center gap-2">
        <Globe size={16} className="text-primary" />
        <h2 className="text-lg font-black text-foreground">Landing Page Sektionen</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          Sichtbar auf der öffentlichen Website
        </span>
      </div>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {landingSections.map(sec => (
          <LandingSectionToggleCard key={sec.key} section={sec} />
        ))}
      </div>

      {/* ── Dashboard Modules ── */}
      <div className="mb-3 flex items-center gap-2">
        <Layers size={16} className="text-violet-500" />
        <h2 className="text-lg font-black text-foreground">Dashboard-Module</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          Änderungen gelten sofort für alle Mitglieder
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map(mod => (
          <ModuleToggleCard key={mod.key} module={mod} />
        ))}
      </div>

      {/* ── Developer notes ── */}
      <div className="mt-8 border border-violet-200 bg-violet-50/50 p-5 dark:border-violet-900 dark:bg-violet-950/20">
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-violet-500">Developer Info</p>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li>• Rolle <code className="text-xs font-mono text-violet-600">developer</code> hat identische Rechte wie <code className="text-xs font-mono">owner</code> plus dieses Panel.</li>
          <li>• Rollen vergeben: <code className="text-xs font-mono">/admin/einstellungen</code> → Mitglied auswählen → Rolle ändern.</li>
          <li>• Module-Änderungen werden sofort auf <code className="text-xs font-mono">/dashboard</code> invalidiert (revalidatePath).</li>
          <li>• Ausgeschaltete Nav-Seiten werden aus der Navbar ausgeblendet und per Middleware auf 404 umgeleitet.</li>
          <li>• Nav-Seiten und Landing-Sektionen werden in der Supabase-Tabelle gespeichert und sind sofort wirksam.</li>
        </ul>
      </div>
    </div>
  )
}
