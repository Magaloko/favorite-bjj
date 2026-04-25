'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'

interface Props {
  categories: string[]
  current: string
}

export function InstagramCategoryFilter({ categories, current }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function handleSelect(cat: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (cat === 'Alle') {
      params.delete('category')
    } else {
      params.set('category', cat)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 40 }}>
      {['Alle', ...categories].map(cat => {
        const isActive = cat === 'Alle' ? current === 'Alle' : current === cat
        return (
          <button
            key={cat}
            onClick={() => handleSelect(cat)}
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              padding: '6px 16px',
              border: isActive ? '1px solid #dc2626' : '1px solid rgba(245,245,240,0.15)',
              background: isActive ? '#dc2626' : 'transparent',
              color: isActive ? '#f5f5f0' : '#9a9a96',
              cursor: 'pointer',
              borderRadius: 2,
            }}
          >
            {cat}
          </button>
        )
      })}
    </div>
  )
}
