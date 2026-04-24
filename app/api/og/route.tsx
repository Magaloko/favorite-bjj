import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const title = searchParams.get('title') || 'Favorite Brazilian Jiu Jitsu'
    const subtitle = searchParams.get('subtitle') || 'BJJ · Grappling · Wrestling · Wien'

    return new ImageResponse(
          (
                  <div
                    style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#0a0a0a',
                                position: 'relative',
                                fontFamily: 'sans-serif',
                              }}
                  >
                    {/* Red accent bar top */}
                    <div
                      style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    height: 6,
                                    background: '#dc2626',
                                  }}
                    />

                    {/* Logo monogram */}
                    <div
                      style={{
                                    display: 'flex',
                                    alignItems: 'baseline',
                                    fontSize: 180,
                                    fontWeight: 900,
                                    color: '#f5f5f0',
                                    letterSpacing: -8,
                                    lineHeight: 1,
                                    marginBottom: 24,
                                  }}
                    >
                      F
                      <span style={{ color: '#dc2626' }}>.</span>
                    </div>

                    {/* Title */}
                    <div
                      style={{
                                    fontSize: 42,
                                    fontWeight: 700,
                                    color: '#f5f5f0',
                                    letterSpacing: -1,
                                    textAlign: 'center',
                                    marginBottom: 16,
                                    maxWidth: 900,
                                  }}
                    >
                      {title}
                    </div>

                    {/* Subtitle */}
                    <div
                      style={{
                                    fontSize: 24,
                                    fontWeight: 400,
                                    color: '#9b9b98',
                                    letterSpacing: 3,
                                    textTransform: 'uppercase',
                                  }}
                    >
                      {subtitle}
                    </div>

                    {/* Red accent bar bottom */}
                    <div
                      style={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    right: 0,
                                    height: 4,
                                    background: '#dc2626',
                                    opacity: 0.4,
                                  }}
                    />
                  </div>
                ),
          {
                  width: 1200,
                  height: 630,
                }
        )
  }
