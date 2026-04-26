import { getLogoUrl } from '@/lib/logo-settings'
import { LoginClient } from './LoginClient'

export default async function LoginPage() {
  const logoSrc = await getLogoUrl()
  return <LoginClient logoSrc={logoSrc} />
}
