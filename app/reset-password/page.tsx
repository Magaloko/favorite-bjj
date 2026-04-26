import { getLogoUrl } from '@/lib/logo-settings'
import { ResetPasswordClient } from './ResetPasswordClient'

export default async function ResetPasswordPage() {
  const logoSrc = await getLogoUrl()
  return <ResetPasswordClient logoSrc={logoSrc} />
}
