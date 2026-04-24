'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { translations, type Lang } from '@/lib/i18n'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#8c8c89', ink: '#0a0a0a', border: 'rgba(245,245,240,0.1)',
}

const STORAGE_KEY = 'axis-cookie-consent'

export function CookieBanner({ lang }: { lang: Lang }) {
  const [visible, setVisible] = useState(false)
  const t = translations[lang].public.cookies

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) setVisible(true)
  }, [])

  function accept() { localStorage.setItem(STORAGE_KEY, 'accepted'); setVisible(false) }
  function dismiss() { localStorage.setItem(STORAGE_KEY, 'dismissed'); setVisible(false) }

  if (!visible) return null

  return (
    <div style={{
      position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
      background: '#0d0d0c',
      borderTop: `2px solid ${C.crimson}`,
      padding: '16px 20px',
    }}>
      <div style={{
        maxWidth: 1280, margin: '0 auto',
        display: 'flex', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', gap: 16,
      }}>
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted, lineHeight: 1.5, flex: 1, minWidth: 240 }}>
          {t.text}{' '}
          <Link href="/impressum" style={{ color: C.chalk, textDecoration: 'underline' }}>{t.privacy}</Link>
        </p>
        <div style={{ display: 'flex', gap: 10, flexShrink: 0 }}>
          <button
            onClick={dismiss}
            style={{
              padding: '12px 20px', border: `1px solid ${C.border}`,
              background: 'transparent',
              fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.14em', color: C.muted,
              cursor: 'pointer', minWidth: 80,
            }}
          >
            {t.ok}
          </button>
          <button
            onClick={accept}
            style={{
              padding: '12px 20px', background: C.crimson, border: 'none',
              fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.14em', color: C.chalk,
              cursor: 'pointer', minWidth: 80,
            }}
          >
            {t.accept}
          </button>
        </div>
      </div>
    </div>
  )
}
