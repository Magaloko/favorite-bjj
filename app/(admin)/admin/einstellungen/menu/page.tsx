import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isStaffLevel } from '@/lib/auth/roles'
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'
import { getNavPreferences, saveNavPreferences } from '@/app/actions/nav-preferences'
import { NavEditor, type EditorCategory } from '@/components/nav/NavEditor'
import type { NavPrefs } from '@/lib/nav/types'

const ADMIN_CATEGORIES: EditorCategory[] = [
  {
    key: 'ops',
    label: 'Operations',
    items: [
      { key: 'admin-dashboard', label: 'Dashboard',  fixed: true },
      { key: 'admin-checkin',   label: 'Check-in' },
      { key: 'admin-klassen',   label: 'Klassen' },
      { key: 'admin-turniere',  label: 'Turniere' },
    ],
  },
  {
    key: 'mitglieder',
    label: 'Mitglieder',
    items: [
      { key: 'admin-mitglieder', label: 'Mitglieder',     fixed: true },
      { key: 'admin-gruppen',    label: 'Gruppen' },
      { key: 'admin-guertel',    label: 'Gürtel' },
      { key: 'admin-leads',      label: 'Leads' },
      { key: 'admin-vertrag',    label: 'Vertrag-Upload' },
    ],
  },
  {
    key: 'business',
    label: 'Business',
    items: [
      { key: 'admin-berichte',  label: 'Berichte' },
      { key: 'admin-broadcast', label: 'Broadcast' },
    ],
  },
  {
    key: 'content',
    label: 'Content',
    items: [
      { key: 'admin-blog',       label: 'Blog' },
      { key: 'admin-curriculum', label: 'Curriculum' },
      { key: 'admin-hero',       label: 'Hero' },
    ],
  },
  {
    key: 'einstellungen',
    label: 'Einstellungen',
    items: [
      { key: 'admin-gym',           label: 'Gym' },
      { key: 'admin-einstellungen', label: 'Einstellungen' },
      { key: 'admin-audit',         label: 'Audit' },
    ],
  },
]

export const metadata = { title: 'Menu anpassen — Admin' }

export default async function AdminMenuPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  await requireOwnerOrRedirect()

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!isStaffLevel(profile?.role)) redirect('/dashboard')

  const prefs = await getNavPreferences('admin')

  async function handleSave(items: NavPrefs) {
    'use server'
    await saveNavPreferences('admin', items)
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="mb-1 text-xl font-black uppercase tracking-wider text-foreground">
        Admin-Menu anpassen
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        Ziehe Einträge um, um die Reihenfolge zu ändern. Mit dem Auge-Symbol kannst du Einträge ein- oder ausblenden.
      </p>
      <NavEditor
        categories={ADMIN_CATEGORIES}
        initialPrefs={prefs}
        onSave={handleSave}
      />
    </div>
  )
}
