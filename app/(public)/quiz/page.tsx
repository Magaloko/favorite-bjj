import type { Metadata } from 'next'
import { QuizSection } from '@/components/public/QuizSection'

export const metadata: Metadata = {
  title: 'Quizze & Spiele | Favorite BJJ',
  description: 'Finde heraus welche Kampfsportart zu dir passt und teste dein BJJ-Wissen.',
}

export default function QuizPage() {
  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a' }}>
      <div style={{ paddingTop: 24 }}>
        <QuizSection />
      </div>
    </div>
  )
}
