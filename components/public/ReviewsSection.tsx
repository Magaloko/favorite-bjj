import { Star, ExternalLink } from 'lucide-react'

const GOOGLE_MAPS_URL = 'https://www.google.com/maps/place/Favorite+Brazilian+Jiu-Jitsu+Academy'

const reviews = [
  {
    name: 'Adrian Hassan',
    date: 'vor einem Jahr',
    rating: 5,
    text: 'Ich wurde auf das Gym durch einen Freund aufmerksam gemacht und kann es mit gutem Gewissen weiterempfehlen. Der Trainer ist nicht nur fachlich top, sondern auch menschlich gesehen – gerade als Anfänger fühlt man sich sofort gut aufgehoben. Er nimmt sich Zeit, motiviert, erklärt verständlich und ist immer für alle da.',
  },
  {
    name: 'Mustafa Zaid',
    date: 'vor 3 Monaten',
    rating: 5,
    text: 'Adam ist der beste Trainer den ich je kennengelernt habe, er ist ein Vorbild und seit dem ich bei ihm trainiere bin ich viel besser geworden und hab mich sehr gut weiterentwickelt dank ihm. In diesem Gym fühl ich mich sehr wohl seit Tag 1 – alle sehr respektvoll und freundlich.',
  },
  {
    name: 'Ekko 21',
    date: 'vor einem Jahr',
    rating: 5,
    text: 'Riesiger Saal mit einer perfekten Atmosphäre. Die Jungs sind super freundlich, hier wird das Miteinander gefördert und jeder hilft jedem, sich stets zu verbessern. Der Trainer Adam ist ein richtig freundlicher Mensch, der ein super Training leitet! Sehr zu empfehlen!',
  },
  {
    name: 'Simon Forgatsch',
    date: 'vor einem Jahr',
    rating: 5,
    text: 'Top Gym mit großer Mattenfläche, der Trainer geht auf jede Frage individuell ein und hilft jedem besser zu werden – egal ob Anfänger oder Fortgeschrittener! Auch für jedes Level sind genügend Trainingspartner anwesend. Überzeugt euch am besten selbst, jeder wird herzlichst empfangen.',
  },
  {
    name: 'Ciprian Edi B.',
    date: 'vor einem Jahr',
    rating: 5,
    text: 'Super Verein. Die Leute sind alle sehr freundlich und man fühlt sich sofort willkommen. Jedes Training macht Spaß und man lernt jedes Mal etwas Neues. Absolute Empfehlung!',
  },
  {
    name: 'Ebu Caner',
    date: 'vor einem Jahr',
    rating: 5,
    text: 'Einfach überragend! Top Trainer, starkes Team und eine Atmosphäre, die motiviert und Spaß macht. Wer echtes Jiu-Jitsu erleben will, ist hier genau richtig!',
  },
  {
    name: 'Rahman Mugaev',
    date: 'vor einem Jahr',
    rating: 5,
    text: 'Top Gym, absolut empfehlenswert! Alle sind super respektvoll, das Klima ist einfach klasse. Ich trainiere jetzt seit fast zwei Jahren bei demselben Trainer – top Betreuung, immer motivierend und kompetent.',
  },
  {
    name: 'Efe Aydin',
    date: 'vor 3 Monaten',
    rating: 5,
    text: 'Trainiere schon seit paar Monaten bei Favorite Jiu Jitsu und ich kann sagen es ist auf jeden Fall ein Top Gym. Trainer extrem kompetent und Team super. Egal ob kompletter Anfänger oder Profi, Hobby-Sportler oder Wettkämpfer – hier ist jeder willkommen.',
  },
  {
    name: 'Samuel Beshara',
    date: 'vor 6 Monaten',
    rating: 5,
    text: 'Bester Trainer und bestes Training – bessere Atmosphäre gibt es nicht. Vor allem das Preis-Leistungs-Verhältnis ist unschlagbar.',
  },
  {
    name: 'Hüseyin Sahan',
    date: 'vor 3 Monaten',
    rating: 5,
    text: 'Ich trainiere jetzt seit paar Monaten dort und kann es wirklich nur weiterempfehlen. Habe meine Erfahrungen in mehreren Gyms gesammelt, jedoch nie so ein tolles Erlebnis wie in diesem Gym erlebt.',
  },
  {
    name: 'Mohamad Mobarak',
    date: 'vor einem Jahr',
    rating: 5,
    text: 'Der Trainer ist sehr gut und erklärt uns alles Schritt für Schritt. Es ist eine gute Atmosphäre dort und sehr sauber. 👍👍👍',
  },
  {
    name: 'Svetko Lisica',
    date: 'vor 3 Monaten',
    rating: 5,
    text: 'Saubere Trainingsfläche, motivierende Atmosphäre und starker Fokus auf Technik, Disziplin und respektvollen Umgang. Empfehlenswert!',
  },
]

const doubled = [...reviews, ...reviews]

function Stars({ count }: { count: number }) {
  return (
    <div style={{ display: 'flex', gap: 2 }} aria-label={`${count} von 5 Sternen`}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={13} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />
      ))}
    </div>
  )
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}

export function ReviewsSection() {
  return (
    <section
      aria-label="Google Rezensionen"
      style={{
        background: '#0a0a0a',
        padding: '96px 0',
        overflow: 'hidden',
        borderTop: '1px solid rgba(245,245,240,0.06)',
      }}
    >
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
          marginBottom: 20,
        }}>
          Was unsere Mitglieder sagen
        </h2>

        {/* Rating + link */}
        <a
          href={GOOGLE_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            textDecoration: 'none',
            padding: '8px 16px',
            border: '1px solid rgba(245,245,240,0.08)',
            transition: 'border-color 0.2s',
          }}
        >
          <div style={{ display: 'flex', gap: 2 }}>
            {[1,2,3,4,5].map(i => <Star key={i} size={15} fill="#f59e0b" color="#f59e0b" aria-hidden="true" />)}
          </div>
          <span style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 12,
            color: '#9a9a96',
            letterSpacing: '0.05em',
          }}>
            5.0 · 50+ Bewertungen auf Google
          </span>
          <ExternalLink size={11} color="#6b6b68" />
        </a>
      </div>

      {/* Slider — pauses on hover via CSS class */}
      <div className="reviews-slider" style={{
        maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        overflow: 'hidden',
      }}>
        <div className="reviews-track" style={{
          display: 'flex',
          gap: 20,
          width: 'max-content',
          animation: 'x-slider 40s linear infinite',
        }}>
          {doubled.map((review, i) => (
            <article key={i} style={{
              width: 'clamp(280px, 36vw, 360px)',
              flexShrink: 0,
              background: '#141414',
              border: '1px solid rgba(245,245,240,0.07)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}>
              {/* Reviewer */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    aria-hidden="true"
                    style={{
                      width: 40, height: 40, borderRadius: '50%',
                      background: '#dc2626',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--f-display)',
                      fontWeight: 900, fontSize: 16,
                      color: '#f5f5f0',
                      flexShrink: 0,
                    }}
                  >
                    {review.name[0]}
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--f-sans)', fontWeight: 600, fontSize: 14, color: '#f5f5f0' }}>
                      {review.name}
                    </div>
                    <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', letterSpacing: '0.05em', marginTop: 2 }}>
                      {review.date}
                    </div>
                  </div>
                </div>
                <GoogleLogo />
              </div>

              <Stars count={review.rating} />

              <p style={{ fontFamily: 'var(--f-sans)', fontSize: 14, lineHeight: 1.65, color: '#9a9a96', margin: 0, flex: 1 }}>
                &ldquo;{review.text}&rdquo;
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
