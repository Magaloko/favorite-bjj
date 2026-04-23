import { createClient } from '@/lib/supabase/server'

/**
 * Retrieve the contract PDF URL from gym_settings.
 * Returns null if not set yet.
 */
export async function getContractUrl(): Promise<string | null> {
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('gym_settings')
      .select('contract_url')
      .eq('id', 1)
      .single()
    return data?.contract_url ?? null
  } catch {
    return null
  }
}

/**
 * Persist a new contract PDF URL into gym_settings.
 */
export async function setContractUrl(url: string | null): Promise<void> {
  const supabase = await createClient()
  await supabase
    .from('gym_settings')
    .update({ contract_url: url })
    .eq('id', 1)
}
