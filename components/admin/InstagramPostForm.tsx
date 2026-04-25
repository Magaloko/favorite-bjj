'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { upsertInstagramPost } from '@/app/actions/instagram-admin'
import { parseInstagramEmbed } from '@/lib/instagram'
import type { InstagramPostAdmin } from '@/app/actions/instagram-admin'

interface Props {
  initial?: InstagramPostAdmin
  onClose: () => void
}

const LABEL_STYLE = {
  display: 'block',
  marginBottom: 4,
  fontSize: 11,
  fontFamily: 'var(--f-mono)',
  letterSpacing: '0.1em',
  textTransform: 'uppercase' as const,
  color: '#9a9a96',
}

const INPUT_STYLE = {
  width: '100%',
  background: '#111',
  border: '1px solid rgba(245,245,240,0.12)',
  color: '#f5f5f0',
  padding: '8px 12px',
  fontFamily: 'var(--f-sans)',
  fontSize: 13,
  boxSizing: 'border-box' as const,
}

export function InstagramPostForm({ initial, onClose }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [rawEmbed, setRawEmbed] = useState(initial?.embed_html ?? '')
  const [embedError, setEmbedError] = useState<string | null>(null)
  const [parsedPermalink, setParsedPermalink] = useState<string | null>(
    initial ? initial.permalink : null
  )
  const [parsedType, setParsedType] = useState<'post' | 'reel' | null>(
    initial ? initial.content_type : null
  )

  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false)
  const [sortOrder, setSortOrder] = useState(initial?.sort_order?.toString() ?? '0')
  const [published, setPublished] = useState(initial?.published ?? false)

  const [saveError, setSaveError] = useState<string | null>(null)

  function handleEmbedChange(value: string) {
    setRawEmbed(value)
    const parsed = parseInstagramEmbed(value)
    if (parsed) {
      setParsedPermalink(parsed.permalink)
      setParsedType(parsed.content_type)
      setEmbedError(null)
    } else if (value.trim()) {
      setParsedPermalink(null)
      setParsedType(null)
      setEmbedError('Kein gültiger Instagram-Embed-Code erkannt.')
    } else {
      setParsedPermalink(null)
      setParsedType(null)
      setEmbedError(null)
    }
  }

  function save() {
    if (!parsedPermalink) return
    setSaveError(null)
    startTransition(async () => {
      const result = await upsertInstagramPost({
        ...(initial?.id ? { id: initial.id } : {}),
        embed_html: rawEmbed,
        title,
        description: description || null,
        category: category || null,
        is_featured: isFeatured,
        sort_order: parseInt(sortOrder, 10) || 0,
        published,
      })
      if (result.error) {
        setSaveError(result.error)
        return
      }
      router.refresh()
      onClose()
    })
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 40,
      display: 'flex',
      justifyContent: 'flex-end',
    }}>
      {/* Backdrop */}
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        width: '100%',
        maxWidth: 400,
        height: '100%',
        background: '#0d0d0d',
        borderLeft: '1px solid rgba(245,245,240,0.08)',
        overflowY: 'auto',
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontFamily: 'var(--f-display)', fontWeight: 900, fontSize: 18, color: '#f5f5f0', margin: 0 }}>
            {initial ? 'Post bearbeiten' : 'Post hinzufügen'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#9a9a96', cursor: 'pointer', fontSize: 18 }}>✕</button>
        </div>

        {/* Embed Code */}
        <div>
          <label style={LABEL_STYLE}>Instagram Embed-Code</label>
          <textarea
            rows={5}
            value={rawEmbed}
            onChange={e => handleEmbedChange(e.target.value)}
            placeholder={'<blockquote class="instagram-media" ...>'}
            style={{ ...INPUT_STYLE, resize: 'vertical', fontFamily: 'var(--f-mono)', fontSize: 11 }}
          />
          {embedError && (
            <p style={{ fontSize: 11, color: '#dc2626', marginTop: 4, fontFamily: 'var(--f-mono)' }}>
              {embedError}
            </p>
          )}
          {parsedPermalink && (
            <p style={{ fontSize: 11, color: '#4ade80', marginTop: 4, fontFamily: 'var(--f-mono)' }}>
              ✓ {parsedType === 'reel' ? 'Reel' : 'Post'} erkannt — {parsedPermalink.replace('https://www.instagram.com', '')}
            </p>
          )}
        </div>

        {/* Title */}
        <div>
          <label style={LABEL_STYLE}>Titel *</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            style={INPUT_STYLE}
          />
        </div>

        {/* Description */}
        <div>
          <label style={LABEL_STYLE}>Beschreibung</label>
          <textarea
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            style={{ ...INPUT_STYLE, resize: 'vertical' }}
          />
        </div>

        {/* Category */}
        <div>
          <label style={LABEL_STYLE}>Kategorie</label>
          <input
            type="text"
            value={category}
            onChange={e => setCategory(e.target.value)}
            placeholder="z.B. Training"
            style={INPUT_STYLE}
          />
        </div>

        {/* Sort Order */}
        <div>
          <label style={LABEL_STYLE}>Reihenfolge</label>
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value)}
            style={INPUT_STYLE}
          />
        </div>

        {/* is_featured toggle */}
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={e => setIsFeatured(e.target.checked)}
          />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
            Featured (Landing Page Widget)
          </span>
        </label>

        {/* published toggle */}
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={published}
            onChange={e => setPublished(e.target.checked)}
          />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
            Veröffentlicht
          </span>
        </label>

        {saveError && (
          <p style={{ fontSize: 12, color: '#dc2626', fontFamily: 'var(--f-mono)' }}>{saveError}</p>
        )}

        <button
          onClick={save}
          disabled={isPending || !parsedPermalink || !title.trim()}
          style={{
            background: '#dc2626',
            color: '#f5f5f0',
            border: 'none',
            padding: '12px 24px',
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            opacity: (isPending || !parsedPermalink || !title.trim()) ? 0.5 : 1,
          }}
        >
          {isPending ? 'Speichern...' : 'Speichern'}
        </button>
      </div>
    </div>
  )
}
