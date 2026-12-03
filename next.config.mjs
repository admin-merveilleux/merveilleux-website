import { withPayload } from '@payloadcms/next/withPayload'

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentUpgrade: 'security',
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.merveilleux.design',
      },
    ],
  },
  // Redirect old URLs for SEO preservation and route local media to static assets
  async redirects() {
    return [
      {
        source: '/api/media/file/:path*',
        destination: '/media/:path*',
        permanent: false,
      },
      {
        source: '/audit',
        destination: '/ameliorer-un-produit/audit-ux',
        permanent: true,
      },
      {
        source: '/maquettes',
        destination: '/ameliorer-un-produit/demo-commerciale',
        permanent: true,
      },
      {
        source: '/design-system',
        destination: '/ameliorer-un-produit/design-system',
        permanent: true,
      },
      {
        source: '/gamification',
        destination: '/ameliorer-un-produit/onboarding',
        permanent: true,
      },
    ]
  },
}

export default withPayload(nextConfig)

