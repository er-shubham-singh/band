import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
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
