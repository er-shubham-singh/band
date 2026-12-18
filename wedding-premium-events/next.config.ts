import type { NextConfig } from 'next'

const backendUrl =
  process.env.BACKEND_API_URL?.replace(/\/+$/, '') || 'http://localhost:5000'

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.corenexis.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'www.greatpopularband.com' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/media/:path*',
        destination: `${backendUrl}/api/media/:path*`,
      },
    ]
  },
}

export default nextConfig
