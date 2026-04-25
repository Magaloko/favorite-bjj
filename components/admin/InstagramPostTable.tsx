'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteInstagramPost, togglePublished } from '@/app/actions/instagram-admin'
import { InstagramPostForm } from './InstagramPostForm'
import type { InstagramPostAdmin } from '@/app/actions/instagram-admin'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface Props {
  posts: InstagramPostAdmin[]
}

export function InstagramPostTable({ posts }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [editing, setEditing] = useState<InstagramPostAdmin | null>(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleDelete(id: string) {
    if (!confirm('Post löschen?')) return
    setError(null)
    startTransition(async () => {
      const result = await deleteInstagramPost(id)
      if (result.error) { setError(result.error); return }
      router.refresh()
    })
  }

  function handleToggle(id: string, current: boolean) {
    setError(null)
    startTransition(async () => {
      const result = await togglePublished(id, !current)
      if (result.error) { setError(result.error); return }
      router.refresh()
    })
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 className="text-2xl font-black text-foreground">Instagram Posts</h1>
        <button
          onClick={() => setCreating(true)}
          className="bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary-foreground"
        >
          + Post hinzufügen
        </button>
      </div>

      {error && <p className="mb-4 text-xs text-destructive">{error}</p>}

      {posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Noch keine Posts. Füge deinen ersten hinzu.</p>
      ) : (
        <div className="divide-y divide-border border border-border bg-card">
          {posts.map(post => (
            <div key={post.id} className="flex items-center justify-between px-4 py-3 gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground truncate">{post.title}</p>
                <p className="text-xs text-muted-foreground">
                  {post.content_type === 'reel' ? 'Reel' : 'Post'}
                  {post.category ? ` · ${post.category}` : ''}
                  {post.is_featured ? ' · ⭐ Featured' : ''}
                  {' · '}
                  {format(new Date(post.created_at), 'dd.MM.yyyy', { locale: de })}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleToggle(post.id, post.published)}
                  disabled={isPending}
                  className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider border disabled:opacity-50 ${
                    post.published
                      ? 'border-green-500/30 text-green-500'
                      : 'border-border text-muted-foreground'
                  }`}
                >
                  {post.published ? 'Live' : 'Entwurf'}
                </button>
                <button
                  onClick={() => setEditing(post)}
                  className="border border-border px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-foreground hover:bg-muted"
                >
                  Bearbeiten
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
                  disabled={isPending}
                  className="border border-destructive px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-destructive disabled:opacity-50"
                >
                  Löschen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(editing || creating) && (
        <InstagramPostForm
          initial={editing ?? undefined}
          onClose={() => { setEditing(null); setCreating(false) }}
        />
      )}
    </div>
  )
}
