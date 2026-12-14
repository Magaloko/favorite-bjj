import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'
import { getPaymentMatrix } from '@/app/actions/payments'
import { PaymentMatrix } from '@/components/admin/PaymentMatrix'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Zahlungen | Admin' }

export default async function ZahlungenPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  await requireOwnerOrRedirect()

  const params = await searchParams
  const currentYear = new Date().getFullYear()
  const parsedYear = Number(params.year)
  const year = Number.isInteger(parsedYear) && parsedYear >= 2020 && parsedYear <= 2100 ? parsedYear : currentYear

  const { data, error } = await getPaymentMatrix(year)

  return (
    <div className="p-6 sm:p-8">
      {error ? (
        <div className="border border-destructive/40 bg-destructive/5 p-6 text-sm">
          <h1 className="mb-2 text-xl font-black text-foreground">Zahlungen</h1>
          <p className="text-destructive">{error}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Bitte führe zuerst die Migration <code className="font-mono">supabase/migrations/20260503_member_payments.sql</code> in Supabase aus.
          </p>
        </div>
      ) : data ? (
        <PaymentMatrix data={data} />
      ) : null}
    </div>
  )
}
