import type { NextConfig } from 'next'
import path from 'path'

const nextConfig: NextConfig = {
    turbopack: {
      root: path.resolve(__dirname),
    },
    images: {
          remotePatterns: [
            {
                      protocol: 'https',
                      hostname: process.env.NEXT_PUBLIC_SUPABASE_URL
                        ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
                                  : 'serrkmokwxqkupugkxud.supabase.co',
                      pathname: '/storage/v1/object/public/**',
            },
                ],
    },
}

export default nextConfig
