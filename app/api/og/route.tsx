import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const title = searchParams.get('title') || 'Brazilian Jiu-Jitsu Wien'
  const subtitle = searchParams.get('subtitle') || 'Gi · No-Gi · Wrestling · Kids'
  const base = new URL(request.url).origin

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#0a0a0a',
          position: 'relative',
          fontFamily: 'sans-serif',
          padding: '0 80px',
        }}
      >
        {/* Red accent bar top */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: '#dc2626' }} />

        {/* Left: text content */}
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, paddingRight: 60 }}>
          {/* Label */}
          <div style={{
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#dc2626',
            marginBottom: 20,
            display: 'flex',
          }}>
            FAVORITE BJJ · WIEN
          </div>
          {/* Title */}
          <div style={{
            fontSize: 64,
            fontWeight: 900,
            color: '#f5f5f0',
            letterSpacing: -2,
            lineHeight: 1.1,
            marginBottom: 20,
            display: 'flex',
          }}>
            {title}
          </div>
          {/* Subtitle */}
          <div style={{
            fontSize: 22,
            fontWeight: 400,
            color: '#9a9a96',
            letterSpacing: 2,
            textTransform: 'uppercase',
            display: 'flex',
          }}>
            {subtitle}
          </div>
          {/* URL tag */}
          <div style={{
            marginTop: 32,
            fontSize: 14,
            color: '#6b6b68',
            letterSpacing: 1,
            display: 'flex',
          }}>
            www.favbjj.at
          </div>
        </div>

        {/* Right: logo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`${base}/images/android-chrome-512x512.png`}
          width={340}
          height={340}
          alt="Favorite BJJ Logo"
          style={{ borderRadius: 16 }}
        />

        {/* Red accent bar bottom */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4, background: '#dc2626', opacity: 0.5 }} />
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
