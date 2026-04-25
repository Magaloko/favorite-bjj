'use client'

import { useEffect } from 'react'
import type { InstagramPostPublic } from '@/app/actions/instagram'

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } }
  }
}

interface Props {
  posts: InstagramPostPublic[]
}

export function InstagramPostGrid({ posts }: Props) {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.instgrm) {
      window.instgrm.Embeds.process()
    }
  }, [posts])

  if (posts.length === 0) {
    return (
      <p style={{
        fontFamily: 'var(--f-mono)',
        fontSize: 12,
        color: '#6b6b68',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        padding: '48px 0',
      }}>
        Keine Posts gefunden.
      </p>
    )
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
      gap: 24,
    }}>
      {posts.map(p => (
        <div key={p.id} dangerouslySetInnerHTML={{ __html: p.embed_html }} />
      ))}
    </div>
  )
}
