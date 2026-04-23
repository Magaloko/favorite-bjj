import { createClient } from '@/lib/supabase/server'

/**
 * Retrieve the contract PDF URL from gym_settings.
 * Returns null if not set yet.
 *
 * We cast the result to any because the generated Supabase types may not yet
 * include the contract_url column (requires running the migration first).
 */
export async function getContractUrl(): Promise<string | null> {
  try {
    const supabase = await createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (supabase as any)
      .from('gym_settings')
      .select('contract_url')
      .eq('id', 1)
      .single()
    return (data?.contract_url as string | null | undefined) ?? null
  } catch {
    return null
  }
}

/**
 * Persist a new contract PDF URL into gym_settings.
 */
export async function setContractUrl(url: string | null): Promise<void> {
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any)
    .from('gym_settings')
    .update({ contract_url: url })
    .eq('id', 1)
}
