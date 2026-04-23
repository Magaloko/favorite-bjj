import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getNavPreferences, saveNavPreferences } from '@/app/actions/nav-preferences'
import { NavEditor, type EditorCategory } from '@/components/nav/NavEditor'
import type { NavPrefs } from '@/lib/nav/types'

const MEMBER_CATEGORIES: EditorCategory[] = [
  {
    key: 'training',
    label: 'Training',
    items: [
      { key: 'buchen',        label: 'Zum Training anmelden', fixed: true },
      { key: 'mein-training', label: 'Training' },
      { key: 'gurtel',        label: 'Gürtel' },
      { key: 'skills',        label: 'Skills' },
    ],
  },
  {
    key: 'community',
    label: 'Community',
    items: [
      { key: 'turniere',    label: 'Turniere' },
      { key: 'bjj-rules',   label: 'BJJ Regeln' },
      { key: 'leaderboard', label: 'Leaderboard' },
    ],
  },
  {
    key: 'profil',
    label: 'Profil',
    items: [
      { key: 'dashboard', label: 'Dashboard', fixed: true },
      { key: 'konto',     label: 'Konto' },
    ],
  },
]

export const metadata = { title: 'Menu anpassen' }

export default async function MemberMenuPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const prefs = await getNavPreferences('member')

  async function handleSave(items: NavPrefs) {
    'use server'
    await saveNavPreferences('member', items)
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="mb-1 text-xl font-black uppercase tracking-wider text-foreground">
        Menu anpassen
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        Ziehe Einträge um, um die Reihenfolge zu ändern. Mit dem Auge-Symbol kannst du Einträge ein- oder ausblenden.
      </p>
      <NavEditor
        categories={MEMBER_CATEGORIES}
        initialPrefs={prefs}
        onSave={handleSave}
      />
    </div>
  )
}
