export interface ParsedInstagramEmbed {
  embed_html: string
  permalink: string
  content_type: 'post' | 'reel'
}

export function parseInstagramEmbed(raw: string): ParsedInstagramEmbed | null {
  if (!raw.includes('<blockquote')) return null

  const permalinkMatch = raw.match(/data-instgrm-permalink="([^"]+)"/)
  if (!permalinkMatch) return null

  let url: URL
  try {
    url = new URL(permalinkMatch[1].replace(/&amp;/g, '&'))
  } catch {
    return null
  }

  const permalink = url.origin + url.pathname
  const content_type: 'post' | 'reel' = /\/(reel|tv)\//.test(permalink) ? 'reel' : 'post'

  // Strip <script> tags — embed.js is loaded globally
  const embed_html = raw.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '').trim()

  return { embed_html, permalink, content_type }
}
