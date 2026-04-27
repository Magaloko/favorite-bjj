import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
    turbopack: {
      root: path.resolve(__dirname),
    },
    async rewrites() {
      return [
        // Serve favicon.ico from /images/ so Google finds it at the canonical path
        { source: '/favicon.ico', destination: '/images/favicon.ico' },
      ]
    },
    images: {
          remotePatterns: [
            {
                      protocol: 'https',
                      hostname: process.env.NEXT_PUBLIC_SUPABASE_URL
                        ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
                                  : 'serrkmokwxqkupugkxud.supabase.co',
                      pathname: '/storage/v1/object/**',
            },
                ],
    },
}

export default nextConfig
