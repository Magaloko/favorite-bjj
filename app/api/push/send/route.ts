import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendPushToRole, sendPushToUser, type PushPayload } from '@/lib/push/send-push'

// POST /api/push/send
// Body: { role?: string; profileId?: string; title: string; body: string; url?: string }
// One of role or profileId is required. Only owner can call this.
export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'owner') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json() as {
    role?: string
    profileId?: string
    title: string
    body: string
    url?: string
  }

  const payload: PushPayload = { title: body.title, body: body.body, url: body.url }

  if (body.profileId) {
    await sendPushToUser(body.profileId, payload)
  } else if (body.role) {
    await sendPushToRole(body.role, payload)
  } else {
    return NextResponse.json({ error: 'role or profileId required' }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
