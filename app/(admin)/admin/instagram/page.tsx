import { isOwnerLevel } from '@/lib/auth/roles'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getAdminInstagramPosts } from '@/app/actions/instagram-admin'
import { InstagramPostTable } from '@/components/admin/InstagramPostTable'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Instagram | Admin' }

export default async function AdminInstagramPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (!isOwnerLevel(profile?.role)) redirect('/admin/dashboard')

  const { data, error } = await getAdminInstagramPosts()

  if (error) {
    return (
      <div className="p-6 sm:p-8">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    )
  }

  return (
    <div className="p-6 sm:p-8">
      <InstagramPostTable posts={data ?? []} />
    </div>
  )
}
