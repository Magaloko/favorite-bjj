// app/(admin)/admin/developer/membership/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isOwnerLevel } from '@/lib/auth/roles'
import { MembershipDashboard } from '@/components/admin/developer/membership/MembershipDashboard'
import type { SubscriptionRow } from '@/lib/membership-analytics'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mitglieder-Dashboard | Developer' }

export default async function MembershipDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!isOwnerLevel(profile?.role)) redirect('/admin/dashboard')

  // subscriptions + profile join
  const { data: subsData, error } = await supabase
    .from('subscriptions')
    .select('id, profile_id, category, duration_months, price_per_month, start_date, end_date, status, payment_method, profiles!inner(full_name, email)')
    .order('start_date', { ascending: false })

  if (error) console.error('[membership dashboard] subscriptions error:', error)

  const rows: SubscriptionRow[] = (subsData ?? []).map(row => {
    const p = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles
    return {
      id: row.id,
      profile_id: row.profile_id,
      // DB column is string (CHECK constraint); domain type uses literal union
      category: row.category as SubscriptionRow['category'],
      duration_months: row.duration_months,
      price_per_month: Number(row.price_per_month),
      start_date: row.start_date,
      end_date: row.end_date,
      status: row.status as SubscriptionRow['status'],
      payment_method: (row.payment_method ?? null) as SubscriptionRow['payment_method'],
      member_name: p?.full_name ?? '—',
      member_email: p?.email ?? null,
    }
  })

  return <MembershipDashboard rows={rows} />
}
