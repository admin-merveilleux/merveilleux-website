import { withPayload } from '@payloadcms/next/withPayload'
import { markets } from './src/i18n/markets.mjs'
import { localizedRewrites } from './src/i18n/routes.mjs'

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
  // Adresses des marchés préfixés (/en/pricing…) servies par src/app/(i18n)/l/[market]
  async rewrites() {
    return {
      beforeFiles: localizedRewrites(markets),
      // Les médias du build sont servis tels quels depuis public/media ; tout autre
      // /media/… (téléversé après le build) est lu par Payload dans le volume UPLOAD_DIR.
      fallback: [{ source: '/media/:path*', destination: '/api/media/file/:path*' }],
    }
  },
  // Redirect old URLs for SEO preservation
  async redirects() {
    return [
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
      // Études de cas : remplacées par les articles du blog (déc. 2026)
      { source: '/realisations/ademova', destination: '/fr/blog/article/ademova-product-builders', permanent: true },
      { source: '/realisations/geolid', destination: '/fr/blog/article/cas-client-geolid-ux-croissance', permanent: true },
      { source: '/realisations/katech', destination: '/realisations', permanent: true },
      { source: '/realisations/logiciels-internes', destination: '/realisations', permanent: true },
      { source: '/realisations/social-box', destination: '/realisations', permanent: true },
      {
        source: '/gamification',
        destination: '/ameliorer-un-produit/onboarding',
        permanent: true,
      },
    ]
  },
}

export default withPayload(nextConfig)

