import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.corenexis.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'www.greatpopularband.com' },
      { protocol: 'https', hostname: 'greatpopularband.com' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
}

export default nextConfig
