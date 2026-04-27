'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { InstagramPostPublic } from '@/app/actions/instagram'

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } }
  }
}

interface Props {
  posts: InstagramPostPublic[]
  heading?: string
  allPostsHref?: string
}

export function InstagramGallery({ posts, heading = 'Aus dem Gym', allPostsHref = '/instagram' }: Props) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, align: 'start', slidesToScroll: 1 })
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(0)

  const processed = useRef(false)

  // Process Instagram embeds once posts are in the DOM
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

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setCanPrev(emblaApi.canScrollPrev())
    setCanNext(emblaApi.canScrollNext())
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on('select', onSelect)
    emblaApi.on('reInit', onSelect)
    return () => { emblaApi.off('select', onSelect); emblaApi.off('reInit', onSelect) }
  }, [emblaApi, onSelect])

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  if (posts.length === 0) return null

  return (
    <section style={{ background: 'var(--pub-bg)', padding: '80px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', paddingLeft: 24, paddingRight: 24 }}>

        {/* Section label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ width: 18, height: 2, background: '#dc2626' }} />
          <p style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 10,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#dc2626',
            margin: 0,
          }}>Instagram</p>
        </div>

        {/* Heading row with nav buttons */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
          <h2 style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 900,
            fontSize: 'clamp(28px, 4vw, 52px)',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            color: 'var(--pub-text)',
            margin: 0,
            lineHeight: 1,
          }}>
            {heading}
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0, marginLeft: 24 }}>
            <a
              href={allPostsHref}
              style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 11,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#dc2626',
                textDecoration: 'none',
              }}
            >
              Alle Posts →
            </a>

            {/* Prev / Next */}
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={scrollPrev}
                disabled={!canPrev}
                aria-label="Vorherige"
                style={{
                  width: 40, height: 40,
                  border: '1px solid var(--pub-border-md)',
                  background: 'var(--pub-surface)',
                  color: canPrev ? 'var(--pub-text)' : 'var(--pub-dim)',
                  cursor: canPrev ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.15s, border-color 0.15s',
                }}
              >
                <ArrowLeft size={16} />
              </button>
              <button
                onClick={scrollNext}
                disabled={!canNext}
                aria-label="Nächste"
                style={{
                  width: 40, height: 40,
                  border: '1px solid var(--pub-border-md)',
                  background: 'var(--pub-surface)',
                  color: canNext ? 'var(--pub-text)' : 'var(--pub-dim)',
                  cursor: canNext ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background 0.15s, border-color 0.15s',
                }}
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Embla viewport — bleeds left for edge-to-edge feel */}
      <div style={{ paddingLeft: 24 }}>
        <div ref={emblaRef} style={{ overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: 16 }}>
            {posts.map((post, i) => (
              <div
                key={post.id}
                style={{
                  flexShrink: 0,
                  width: 'min(340px, 80vw)',
                  background: 'var(--pub-surface)',
                  border: '1px solid var(--pub-border)',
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
                  borderTop: '1px solid var(--pub-border)',
                }}>
                  <p style={{
                    fontFamily: 'var(--f-mono)',
                    fontSize: 10,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'var(--pub-dim)',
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
                      color: 'var(--pub-text)',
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
        </div>
      </div>

      {/* Dot indicators */}
      {posts.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 24 }}>
          {posts.map((_, i) => (
            <button
              key={i}
              onClick={() => emblaApi?.scrollTo(i)}
              aria-label={`Slide ${i + 1}`}
              style={{
                width: i === selectedIndex ? 20 : 6,
                height: 6,
                borderRadius: 3,
                border: 'none',
                background: i === selectedIndex ? '#dc2626' : 'var(--pub-border-xl)',
                cursor: 'pointer',
                padding: 0,
                transition: 'width 0.2s, background 0.2s',
              }}
            />
          ))}
        </div>
      )}
    </section>
  )
}
