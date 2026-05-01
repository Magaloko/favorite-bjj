import { describe, it, expect } from 'vitest'
import { parseHost } from '@/lib/tenant-resolver'

describe('parseHost', () => {
  it('parses apex domain to apex marker', () => {
    expect(parseHost('favbjj.at')).toEqual({ kind: 'apex' })
  })
  it('treats www as apex', () => {
    expect(parseHost('www.favbjj.at')).toEqual({ kind: 'apex' })
  })
  it('parses subdomain to slug', () => {
    expect(parseHost('gracie.favbjj.at')).toEqual({ kind: 'slug', slug: 'gracie' })
  })
  it('parses multi-part slugs correctly', () => {
    expect(parseHost('test-gym-1.favbjj.at')).toEqual({ kind: 'slug', slug: 'test-gym-1' })
  })
  it('rejects reserved subdomains', () => {
    expect(parseHost('app.favbjj.at')).toEqual({ kind: 'reserved', name: 'app' })
    expect(parseHost('api.favbjj.at')).toEqual({ kind: 'reserved', name: 'api' })
  })
  it('strips port from host', () => {
    expect(parseHost('favbjj.at:3000')).toEqual({ kind: 'apex' })
    expect(parseHost('gracie.favbjj.at:3000')).toEqual({ kind: 'slug', slug: 'gracie' })
  })
  it('handles localhost dev (apex)', () => {
    expect(parseHost('localhost:3000')).toEqual({ kind: 'apex' })
  })
  it('handles localhost dev (subdomain)', () => {
    expect(parseHost('gracie.localhost:3000')).toEqual({ kind: 'slug', slug: 'gracie' })
  })
  it('handles vercel preview deploys as apex', () => {
    expect(parseHost('favorite-bjj-git-feature-magaloko.vercel.app')).toEqual({ kind: 'apex' })
  })
  it('returns invalid for empty host', () => {
    expect(parseHost('')).toEqual({ kind: 'invalid' })
  })
  it('rejects invalid slug characters', () => {
    expect(parseHost('Gym!.favbjj.at')).toEqual({ kind: 'invalid' })
  })
})
