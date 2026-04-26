import { getGymSettings, patchGymSettings } from '@/lib/gym-settings'

/**
 * Retrieve the contract PDF URL from gym_settings.
 * Returns null if not set yet.
 */
export async function getContractUrl(): Promise<string | null> {
  try {
    const settings = await getGymSettings()
    return settings.contract_url ?? null
  } catch {
    return null
  }
}

/**
 * Persist a new contract PDF URL into gym_settings.
 */
export async function setContractUrl(url: string | null): Promise<void> {
  await patchGymSettings({ contract_url: url })
}
