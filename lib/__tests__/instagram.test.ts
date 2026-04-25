import { describe, it, expect } from 'vitest'
import { parseInstagramEmbed } from '../instagram'

const SAMPLE_POST_EMBED = `<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="https://www.instagram.com/p/ABC123/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14"> </blockquote>
<script async src="//www.instagram.com/embed.js"></script>`

const SAMPLE_REEL_EMBED = `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/XYZ789/?utm_source=ig_embed" data-instgrm-version="14"> </blockquote>
<script async src="//www.instagram.com/embed.js"></script>`

const SAMPLE_TV_EMBED = `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/tv/DEF456/?utm_source=ig_embed" data-instgrm-version="14"> </blockquote>`

describe('parseInstagramEmbed', () => {
  it('extracts permalink from a post embed, strips UTM params', () => {
    const result = parseInstagramEmbed(SAMPLE_POST_EMBED)
    expect(result).not.toBeNull()
    expect(result!.permalink).toBe('https://www.instagram.com/p/ABC123/')
  })

  it('strips the <script> tag from embed_html', () => {
    const result = parseInstagramEmbed(SAMPLE_POST_EMBED)
    expect(result!.embed_html).not.toContain('<script')
    expect(result!.embed_html).toContain('<blockquote')
  })

  it('detects content_type post for /p/ URLs', () => {
    const result = parseInstagramEmbed(SAMPLE_POST_EMBED)
    expect(result!.content_type).toBe('post')
  })

  it('detects content_type reel for /reel/ URLs', () => {
    const result = parseInstagramEmbed(SAMPLE_REEL_EMBED)
    expect(result!.content_type).toBe('reel')
  })

  it('detects content_type reel for /tv/ URLs', () => {
    const result = parseInstagramEmbed(SAMPLE_TV_EMBED)
    expect(result!.content_type).toBe('reel')
  })

  it('returns null for non-Instagram embed input', () => {
    expect(parseInstagramEmbed('<div>not an embed</div>')).toBeNull()
    expect(parseInstagramEmbed('')).toBeNull()
    expect(parseInstagramEmbed('<blockquote>no permalink attr</blockquote>')).toBeNull()
  })
})
