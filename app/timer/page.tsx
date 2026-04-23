import type { Metadata } from 'next'
import { GymTimer } from '@/components/timer/GymTimer'

export const metadata: Metadata = {
  title: 'BJJ Timer | Favorite BJJ',
  description: 'Trainingstimer für Brazilian Jiu-Jitsu — Runden, Pausen, Auswertung.',
}

export default function TimerPage() {
  return <GymTimer />
}
