'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Youtube from '@tiptap/extension-youtube'
import Link from '@tiptap/extension-link'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { useEffect, useState } from 'react'

interface Props {
  value: string
  onChange: (html: string) => void
}

const btnCls = 'px-2 py-1 text-xs border border-border bg-background hover:bg-muted disabled:opacity-40 transition-colors'
const activeCls = 'bg-muted text-foreground'

export function BlogEditor({ value, onChange }: Props) {
  const [igUrl, setIgUrl] = useState('')
  const [showIgDialog, setShowIgDialog] = useState(false)
  const [ytUrl, setYtUrl] = useState('')
  const [showYtDialog, setShowYtDialog] = useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit,
      Youtube.configure({ width: 640, height: 360, nocookie: true }),
      Link.configure({ openOnClick: false }),
      Image,
      Placeholder.configure({ placeholder: 'Blog-Inhalt schreiben …' }),
    ],
    content: value || '',
    onUpdate({ editor }) {
      onChange(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm prose-invert max-w-none focus:outline-none min-h-[320px] px-4 py-3',
      },
    },
  })

  // Sync initial value when editing existing post
  useEffect(() => {
    if (editor && value && editor.getHTML() !== value) {
      editor.commands.setContent(value, { emitUpdate: false })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor])

  function insertYoutube() {
    if (!ytUrl.trim() || !editor) return
    editor.commands.setYoutubeVideo({ src: ytUrl.trim() })
    setYtUrl('')
    setShowYtDialog(false)
  }

  function insertInstagram() {
    if (!igUrl.trim() || !editor) return
    // Extract shortcode from URL: https://www.instagram.com/p/SHORTCODE/
    const match = igUrl.trim().match(/instagram\.com\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)/)
    if (!match) return
    const shortcode = match[1]
    const embedHtml = `<div class="ig-embed-wrapper" data-ig="${shortcode}"><blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/p/${shortcode}/" data-instgrm-version="14" style="background:#FFF;border:0;border-radius:3px;box-shadow:0 0 1px 0 rgba(0,0,0,.5),0 1px 10px 0 rgba(0,0,0,.15);margin:1rem auto;max-width:540px;min-width:326px;padding:0;width:99.375%;"><div style="padding:16px;"><a href="https://www.instagram.com/p/${shortcode}/" target="_blank" rel="noreferrer">Instagram-Beitrag ansehen</a></div></blockquote></div>`
    editor.commands.insertContent(embedHtml)
    setIgUrl('')
    setShowIgDialog(false)
  }

  if (!editor) return null

  return (
    <div className="border border-border bg-card">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 border-b border-border p-2">
        <button type="button" className={`${btnCls} font-bold ${editor.isActive('bold') ? activeCls : ''}`}
          onClick={() => editor.chain().focus().toggleBold().run()}>B</button>
        <button type="button" className={`${btnCls} italic ${editor.isActive('italic') ? activeCls : ''}`}
          onClick={() => editor.chain().focus().toggleItalic().run()}>I</button>
        <button type="button" className={`${btnCls} line-through ${editor.isActive('strike') ? activeCls : ''}`}
          onClick={() => editor.chain().focus().toggleStrike().run()}>S</button>

        <div className="mx-1 w-px bg-border" />

        <button type="button" className={`${btnCls} ${editor.isActive('heading', { level: 2 }) ? activeCls : ''}`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>H2</button>
        <button type="button" className={`${btnCls} ${editor.isActive('heading', { level: 3 }) ? activeCls : ''}`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>H3</button>

        <div className="mx-1 w-px bg-border" />

        <button type="button" className={`${btnCls} ${editor.isActive('bulletList') ? activeCls : ''}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}>— Liste</button>
        <button type="button" className={`${btnCls} ${editor.isActive('blockquote') ? activeCls : ''}`}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}>" Zitat</button>

        <div className="mx-1 w-px bg-border" />

        <button type="button" className={btnCls}
          onClick={() => setShowYtDialog(v => !v)}>▶ YouTube</button>
        <button type="button" className={btnCls}
          onClick={() => setShowIgDialog(v => !v)}>📷 Instagram</button>
      </div>

      {/* YouTube dialog */}
      {showYtDialog && (
        <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2">
          <input
            autoFocus
            type="url"
            value={ytUrl}
            onChange={e => setYtUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), insertYoutube())}
            placeholder="https://www.youtube.com/watch?v=..."
            className="flex-1 border border-border bg-input px-2 py-1 font-mono text-xs"
          />
          <button type="button" onClick={insertYoutube}
            className="bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Einfügen</button>
          <button type="button" onClick={() => setShowYtDialog(false)}
            className="text-xs text-muted-foreground hover:text-foreground">✕</button>
        </div>
      )}

      {/* Instagram dialog */}
      {showIgDialog && (
        <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2">
          <input
            autoFocus
            type="url"
            value={igUrl}
            onChange={e => setIgUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), insertInstagram())}
            placeholder="https://www.instagram.com/p/..."
            className="flex-1 border border-border bg-input px-2 py-1 font-mono text-xs"
          />
          <button type="button" onClick={insertInstagram}
            className="bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">Einfügen</button>
          <button type="button" onClick={() => setShowIgDialog(false)}
            className="text-xs text-muted-foreground hover:text-foreground">✕</button>
        </div>
      )}

      {/* Editor area */}
      <EditorContent editor={editor} />
    </div>
  )
}
