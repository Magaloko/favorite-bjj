import { Suspense } from 'react'
import { BeitretenForm } from './BeitretenForm'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Einloggen | Favorite BJJ' }

export default function BeitretenPage() {
  return (
    <Suspense>
      <BeitretenForm />
    </Suspense>
  )
}
