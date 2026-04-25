import Image from 'next/image'
import { MapPin, Calendar } from 'lucide-react'
import type { TournamentPublic } from '@/app/actions/public-tournaments'
import { translations, type Lang } from '@/lib/i18n'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#6b6b68', ink: '#0a0a0a', border: 'rgba(245,245,240,0.08)',
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function TournamentCard({ tournament, lang }: { tournament: TournamentPublic; index: number; lang: Lang }) {
  const { name, date, endDate, location, type, description, external_url, approvedParticipants } = tournament
  const tt = translations[lang].public.tournaments

  return (
    <article style={{ background: C.ink, padding: '28px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
        <h3 style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 900, color: C.chalk, textTransform: 'uppercase', letterSpacing: '-0.01em', margin: 0 }}>
          {name}
        </h3>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase',
          padding: '4px 10px',
          background: type === 'internal' ? `${C.crimson}20` : `${C.chalk}10`,
          color: type === 'internal' ? C.crimson : C.muted,
          flexShrink: 0,
        }}>
          {type === 'internal' ? tt.typeInternal : tt.typeExternal}
        </span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 20px', marginBottom: 16 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--f-mono)', fontSize: 10, color: C.muted }}>
          <Calendar size={11} color={C.dim} />
          {formatDate(date)}{endDate ? ` – ${formatDate(endDate)}` : ''}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'var(--f-mono)', fontSize: 10, color: C.muted }}>
          <MapPin size={11} color={C.dim} />
          {location}
        </span>
      </div>

      {description && (
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: C.muted, lineHeight: 1.6, marginBottom: 16 }}>
          {description}
        </p>
      )}

      {external_url && (
        <a
          href={external_url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-block',
            marginTop: 12,
            background: '#dc2626',
            color: '#f5f5f0',
            fontFamily: 'var(--f-mono)',
            fontSize: 10,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            padding: '8px 16px',
            textDecoration: 'none',
          }}
        >
          Jetzt anmelden →
        </a>
      )}

      {approvedParticipants.length > 0 && (
        <div>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: C.dim, marginBottom: 12 }}>
            {approvedParticipants.length} {tt.participantsConfirmed}
          </p>
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
            {approvedParticipants.map((p, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: 52 }}>
                <div style={{ width: 40, height: 40, overflow: 'hidden', background: C.border, border: `1px solid ${C.border}`, marginBottom: 6, position: 'relative' }}>
                  {p.avatarUrl ? (
                    <Image src={p.avatarUrl} alt={p.name} fill style={{ objectFit: 'cover' }} sizes="40px" />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--f-mono)', fontSize: 12, fontWeight: 700, color: C.dim }}>
                      {p.name[0]}
                    </div>
                  )}
                </div>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: C.dim, textAlign: 'center', width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {p.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
