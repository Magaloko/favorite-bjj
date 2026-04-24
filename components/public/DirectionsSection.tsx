'use client'

import { useState } from 'react'
import { ArrowRight, MapPin, Navigation, Train, Car } from 'lucide-react'
import gymConfig from '@/gym.config'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#6b6b68', ink: '#0a0a0a', border: 'rgba(245,245,240,0.08)',
}

interface DirectionsSectionProps {
  address: string
  postalCode?: string
  city?: string
  publicTransport?: string
  parking?: string
  mapEmbedUrl?: string
  mapLink?: string
}

export function DirectionsSection({
  address, postalCode, city,
  publicTransport, parking,
  mapEmbedUrl, mapLink,
}: DirectionsSectionProps) {
  const [userAddress, setUserAddress] = useState('')

  const destination = [address, postalCode, city].filter(Boolean).join(', ')
  const encodedDest = encodeURIComponent(destination)
  const embedUrl = mapEmbedUrl || `https://www.google.com/maps?q=${encodedDest}&output=embed`
  const openMapsLink = mapLink || `https://www.google.com/maps/search/?api=1&query=${encodedDest}`

  function handleDirections(e: React.FormEvent) {
    e.preventDefault()
    const origin = encodeURIComponent(userAddress.trim())
    if (!origin) return
    window.open(
      `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${encodedDest}&travelmode=transit`,
      '_blank', 'noopener,noreferrer',
    )
  }

  return (
    <section id="anfahrt" style={{ background: '#111110', padding: '80px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 18, height: 2, background: C.crimson }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
              Anfahrt
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--f-display)', fontSize: 'clamp(36px, 5vw, 64px)',
            fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
            letterSpacing: '-0.02em', lineHeight: 0.9, margin: 0,
          }}>
            So findest du{' '}
            <span style={{ color: C.crimson }}>uns.</span>
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, background: C.border }} className="grid-cols-1 md:grid-cols-2">

          {/* Left — address + form + transport */}
          <div style={{ background: C.ink, padding: '40px 36px', display: 'flex', flexDirection: 'column', gap: 32 }}>

            {/* Address */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <MapPin size={12} color={C.dim} />
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: C.dim }}>
                  Adresse
                </span>
              </div>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 'clamp(22px, 3vw, 32px)', fontWeight: 900, color: C.crimson, textTransform: 'uppercase', letterSpacing: '-0.01em', lineHeight: 1.1 }}>
                {address}
              </div>
              {(postalCode || city) && (
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 900, color: C.crimson, textTransform: 'uppercase' }}>
                  {[postalCode, city?.toUpperCase()].filter(Boolean).join(' ')}
                </div>
              )}
              <a
                href={openMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  marginTop: 14, fontFamily: 'var(--f-mono)', fontSize: 10,
                  fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em',
                  color: C.chalk, textDecoration: 'none',
                  borderBottom: `1px solid rgba(245,245,240,0.2)`, paddingBottom: 2,
                }}
              >
                In Google Maps öffnen <ArrowRight size={12} />
              </a>
            </div>

            {/* Route form */}
            <div>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: C.dim, marginBottom: 10 }}>
                Route berechnen
              </div>
              <form onSubmit={handleDirections} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="text"
                    value={userAddress}
                    onChange={e => setUserAddress(e.target.value)}
                    placeholder="Deine Adresse…"
                    style={{
                      flex: 1, border: `1px solid ${C.border}`,
                      background: 'rgba(245,245,240,0.04)', color: C.chalk,
                      padding: '10px 14px', fontFamily: 'var(--f-mono)', fontSize: 12,
                      outline: 'none',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!userAddress.trim()}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '10px 18px', background: C.crimson, border: 'none',
                      color: C.chalk, fontFamily: 'var(--f-mono)', fontSize: 10,
                      fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em',
                      cursor: userAddress.trim() ? 'pointer' : 'not-allowed',
                      opacity: userAddress.trim() ? 1 : 0.4,
                    }}
                  >
                    <Navigation size={12} /> Route
                  </button>
                </div>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: C.dim }}>
                  Öffnet Google Maps mit der Route zum Gym.
                </span>
              </form>
            </div>

            {/* Transport info */}
            {(publicTransport || parking) && (
              <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
                {publicTransport && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                      <Train size={12} color={C.dim} />
                      <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: C.dim }}>
                        Öffentlich
                      </span>
                    </div>
                    <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: C.muted, lineHeight: 1.7, margin: 0 }}>{publicTransport}</p>
                  </div>
                )}
                {parking && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                      <Car size={12} color={C.dim} />
                      <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: C.dim }}>
                        Auto / Parken
                      </span>
                    </div>
                    <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: C.muted, lineHeight: 1.7, margin: 0 }}>{parking}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right — map */}
          <a
            href={openMapsLink}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'block', position: 'relative', minHeight: 480, overflow: 'hidden', background: '#1a1a18' }}
            aria-label={`${gymConfig.name} auf Google Maps öffnen`}
          >
            <iframe
              src={embedUrl}
              title={`${gymConfig.name} — Karte`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none', filter: 'grayscale(1) contrast(1.1)', pointerEvents: 'none' }}
              allowFullScreen
            />
            {/* Hover overlay */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)',
              display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start',
              padding: 20,
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: C.crimson, padding: '10px 18px',
                fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.14em', color: C.chalk,
              }}>
                <Navigation size={12} /> Karte öffnen
              </div>
            </div>
          </a>
        </div>
      </div>
    </section>
  )
}
