import type { Lang } from '@/lib/i18n'
import type { NavConfig } from '../types'
import { ownerNavConfig } from './owner'
import { coachNavConfig } from './coach'
import { developerNavConfig } from './developer'

export { ownerNavConfig, coachNavConfig, developerNavConfig }

export function getRoleNavConfig(role: 'coach' | 'owner' | 'developer', lang: Lang): NavConfig {
  if (role === 'developer') return developerNavConfig(lang)
  if (role === 'owner') return ownerNavConfig(lang)
  return coachNavConfig(lang)
}
