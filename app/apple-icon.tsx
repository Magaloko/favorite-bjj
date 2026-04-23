import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0a0a0a',
          position: 'relative',
        }}
      >
        {/* Crimson accent bar (tape) top-left */}
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 22,
            width: 40,
            height: 4,
            background: '#dc2626',
          }}
        />
        {/* Monogram */}
        <div
          style={{
            fontFamily: 'sans-serif',
            fontSize: 120,
            fontWeight: 900,
            color: '#f5f5f0',
            letterSpacing: -6,
            lineHeight: 1,
            display: 'flex',
          }}
        >
          F
          <span style={{ color: '#dc2626' }}>.</span>
        </div>
        {/* Mono tag bottom */}
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: 'monospace',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 3,
            color: '#6b6b68',
            textTransform: 'uppercase',
          }}
        >
          BJJ · WIEN
        </div>
      </div>
    ),
    { ...size }
  )
}
