import { getGymSettings, patchGymSettings } from '@/lib/gym-settings'
import gymConfig from '@/gym.config'

export async function getLogoUrl(): Promise<string> {
  try {
    const settings = await getGymSettings()
    return settings.logo_url ?? gymConfig.logo
  } catch {
    return gymConfig.logo
  }
}

export async function setLogoUrl(url: string | null): Promise<void> {
  await patchGymSettings({ logo_url: url })
}
