import { getLogoUrl } from '@/lib/logo-settings'
import { UpdatePasswordClient } from './UpdatePasswordClient'

export default async function UpdatePasswordPage() {
  const logoSrc = await getLogoUrl()
  return <UpdatePasswordClient logoSrc={logoSrc} />
}
