import type { Metadata } from 'next'
import { GymTimer } from '@/components/timer/GymTimer'

export const metadata: Metadata = {
  title: 'Sporttimer | Favorite BJJ',
  description: 'Trainingstimer für alle Kampfsportarten — BJJ, Boxing, Wrestling, MMA, HIIT und mehr.',
}

export default function TimerPage() {
  return <GymTimer />
}
