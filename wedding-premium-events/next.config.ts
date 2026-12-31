import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
    deviceSizes: [384, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.corenexis.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: '**.supabase.co' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: '**.googleusercontent.com' },
      { protocol: 'https', hostname: 'www.greatpopularband.com' },
      { protocol: 'https', hostname: 'greatpopularband.com' },
      { protocol: 'http', hostname: 'localhost' },
    ],
  },
  experimental: {
    optimizePackageImports: ['react-icons', 'lucide-react', 'framer-motion'],
  },
  async headers() {
    return [
      {
        source: '/band/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/video/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=2592000, stale-while-revalidate=86400',
          },
        ],
      },
      {
        source: '/:icon(favicon\\.ico|favicon-48x48\\.png|favicon-512x512\\.png|apple-touch-icon\\.png)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=604800, stale-while-revalidate=86400',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/punjabi-dhol-nagada-in-dehradun',
        destination: '/services/punjabi-dhol-nagada',
        statusCode: 301,
      },
      {
        source: '/dj-on-wheels-in-dehradun',
        destination: '/services/dj-on-wheels-in-dehradun',
        statusCode: 301,
      },
      {
        source: '/vintage-car-for-wedding-in-dehradun',
        destination: '/services/vintage-cars',
        statusCode: 301,
      },
      {
        source: '/royal-baggi-ghodi-in-dehradun',
        destination: '/services/royal-baggi-ghodi',
        statusCode: 301,
      },
      {
        source: '/decorative-umbrella-lights-in-dehradun',
        destination: '/services/decorative-umbrella-lights',
        statusCode: 301,
      },
      {
        source: '/wedding-special-effects-in-dehradun',
        destination: '/services/special-effects',
        statusCode: 301,
      },
      {
        source: '/wedding-coordinator-in-dehradun',
        destination: '/services/relationship-managers',
        statusCode: 301,
      },
    ]
  },
}

export default nextConfig
