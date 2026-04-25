'use client'

import { useEffect, useRef } from 'react'
import type { InstagramPostPublic } from '@/app/actions/instagram'

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } }
  }
}

interface Props {
  posts: InstagramPostPublic[]
}

export function InstagramSlider({ posts }: Props) {
  const processed = useRef(false)

  useEffect(() => {
    const tryProcess = () => {
      if (window.instgrm) {
        window.instgrm.Embeds.process()
        processed.current = true
      }
    }

    tryProcess()

    if (!processed.current) {
      const interval = setInterval(() => {
        if (window.instgrm) {
          window.instgrm.Embeds.process()
          processed.current = true
          clearInterval(interval)
        }
      }, 300)
      return () => clearInterval(interval)
    }
  }, [posts])

  return (
    <div style={{ position: 'relative' }}>
      {/* Slider track */}
      <div
        style={{
          display: 'flex',
          gap: 16,
          overflowX: 'auto',
          scrollSnapType: 'x mandatory',
          scrollBehavior: 'smooth',
          WebkitOverflowScrolling: 'touch',
          paddingBottom: 8,
          // Hide scrollbar cross-browser
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
        }}
        className="instagram-slider-track"
      >
        {posts.map(post => (
          <div
            key={post.id}
            style={{
              flexShrink: 0,
              scrollSnapAlign: 'start',
              width: 'min(340px, 80vw)',
              background: '#111110',
              border: '1px solid rgba(245,245,240,0.07)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Embed */}
            <div
              style={{ flex: 1 }}
              dangerouslySetInnerHTML={{ __html: post.embed_html }}
            />
            {/* Card footer */}
            <div style={{
              padding: '10px 14px 12px',
              borderTop: '1px solid rgba(245,245,240,0.06)',
            }}>
              <p style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 10,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#6b6b68',
                margin: 0,
              }}>
                {post.content_type === 'reel' ? '▶ Reel' : '◼ Post'}
                {post.category ? ` · ${post.category}` : ''}
              </p>
              {post.title && (
                <p style={{
                  fontFamily: 'var(--f-display)',
                  fontWeight: 700,
                  fontSize: 13,
                  color: '#f5f5f0',
                  margin: '4px 0 0',
                  lineHeight: 1.3,
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}>
                  {post.title}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Hide scrollbar via global style injection */}
      <style>{`.instagram-slider-track::-webkit-scrollbar { display: none; }`}</style>
    </div>
  )
}
