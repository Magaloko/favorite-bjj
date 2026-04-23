'use server'

import { assertStaff } from '@/lib/auth'
import { generateCheckinToken } from '@/lib/checkin-token'

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.favbjj.at'

export async function getCheckinTokenUrl(sessionId: string): Promise<string | null> {
  const auth = await assertStaff()
  if ('error' in auth) return null
  const token = generateCheckinToken(sessionId)
  return `${BASE}/scan?t=${token}`
}
