'use client'

import { Star } from 'lucide-react'

const reviews = [
  {
    name: 'Markus W.',
    date: 'vor 2 Monaten',
    rating: 5,
    text: 'Absolut top Gym! Ich trainiere seit einem Jahr hier und bin begeistert. Die Trainer sind super kompetent und nehmen sich Zeit für jeden – egal ob Anfänger oder Fortgeschrittener. Tolle Gemeinschaft, sehr familiäre Atmosphäre.',
  },
  {
    name: 'Julia K.',
    date: 'vor 3 Monaten',
    rating: 5,
    text: 'Bestes BJJ-Gym in Wien! Ich habe bei Null angefangen und fühle mich hier von Anfang an willkommen. Die Trainingsfläche ist top ausgestattet und sauber. Kann ich jedem empfehlen, der BJJ ausprobieren möchte.',
  },
  {
    name: 'Thomas B.',
    date: 'vor 5 Monaten',
    rating: 5,
    text: 'Sehr professionelles Team mit wirklich guten Trainern. Die Probeeinheit war super unkompliziert und ich bin direkt dabei geblieben. Die Mischung aus Technik und Live-Training ist perfekt. 5 Sterne ohne zu zögern.',
  },
  {
    name: 'Lukas M.',
    date: 'vor 6 Monaten',
    rating: 5,
    text: 'Favorite BJJ ist mehr als ein Gym – es ist eine Community. Hier trainiert man nicht nur, sondern wächst als Person. Turniere werden aktiv gefördert und vorbereitet. Für mich das beste Training, das ich je hatte.',
  },
  {
    name: 'Sarah F.',
    date: 'vor 7 Monaten',
    rating: 5,
    text: 'Als Frau war ich anfangs etwas unsicher, aber das Team hat mich von Tag 1 perfekt aufgenommen. Kein Ego, nur gutes Training. Die Kids-Klassen sind auch fantastisch – mein Sohn liebt es!',
  },
  {
    name: 'David Č.',
    date: 'vor 8 Monaten',
    rating: 5,
    text: 'Trainiere seit 2 Jahren hier und bin jedes Mal motiviert hinzugehen. Beide Head Coaches sind extrem erfahren und erklären Techniken sehr klar. Grappling, No-Gi und Gi – alles auf hohem Niveau.',
  },
  {
    name: 'Anna R.',
    date: 'vor 10 Monaten',
    rating: 5,
    text: 'Habe mit dem kostenlosen Probetraining angefangen und bin sofort Mitglied geworden. Super sauberes Studio, nette Leute, keine unangenehme Atmosphäre. Die Flexibilität bei den Trainingszeiten ist auch sehr angenehm.',
  },
  {
    name: 'Michael S.',
    date: 'vor 11 Monaten',
    rating: 5,
    text: 'Für alle die Kampfsport lernen wollen absolut zu empfehlen! Ich hatte null Vorkenntnisse und nach ein paar Monaten merke ich schon deutliche Fortschritte. Die Trainer kennen wirklich jeden beim Namen – sehr persönlich.',
  },
]

const doubled = [...reviews, ...reviews]

function StarRow({ count }: { count: number }) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={13} fill="#f59e0b" color="#f59e0b" />
      ))}
    </div>
  )
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-label="Google" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

export function ReviewsSection() {
  return (
    <section style={{
      background: '#0a0a0a',
      padding: '96px 0',
      overflow: 'hidden',
      borderTop: '1px solid rgba(245,245,240,0.06)',
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 56, padding: '0 24px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          marginBottom: 16,
          padding: '6px 14px',
          border: '1px solid rgba(245,245,240,0.1)',
          fontSize: 11,
          fontFamily: 'var(--f-mono)',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: '#9a9a96',
        }}>
          <GoogleLogo />
          Google Rezensionen
        </div>
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontSize: 'clamp(32px, 5vw, 52px)',
          fontWeight: 900,
          letterSpacing: '-0.02em',
          textTransform: 'uppercase',
          color: '#f5f5f0',
          lineHeight: 0.9,
          marginBottom: 16,
        }}>
          Was unsere Members sagen
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <div style={{ display: 'flex', gap: 2 }}>
            {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />)}
          </div>
          <span style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 13,
            color: '#9a9a96',
            letterSpacing: '0.05em',
          }}>
            5.0 · 50+ Bewertungen auf Google
          </span>
        </div>
      </div>

      {/* Slider */}
      <div style={{
        maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex',
          gap: 20,
          width: 'max-content',
          animation: 'x-slider 40s linear infinite',
        }}>
          {doubled.map((review, i) => (
            <div key={i} style={{
              width: 360,
              flexShrink: 0,
              background: '#141414',
              border: '1px solid rgba(245,245,240,0.07)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}>
              {/* Top row */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {/* Avatar */}
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: '#dc2626',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--f-display)',
                    fontWeight: 900, fontSize: 16,
                    color: '#f5f5f0',
                    flexShrink: 0,
                  }}>
                    {review.name[0]}
                  </div>
                  <div>
                    <div style={{
                      fontFamily: 'var(--f-sans)',
                      fontWeight: 600, fontSize: 14,
                      color: '#f5f5f0',
                    }}>
                      {review.name}
                    </div>
                    <div style={{
                      fontFamily: 'var(--f-mono)',
                      fontSize: 10, color: '#6b6b68',
                      letterSpacing: '0.05em',
                      marginTop: 2,
                    }}>
                      {review.date}
                    </div>
                  </div>
                </div>
                <GoogleLogo />
              </div>

              {/* Stars */}
              <StarRow count={review.rating} />

              {/* Text */}
              <p style={{
                fontFamily: 'var(--f-sans)',
                fontSize: 14,
                lineHeight: 1.65,
                color: '#9a9a96',
                margin: 0,
                flex: 1,
              }}>
                &ldquo;{review.text}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
