import { withPayload } from '@payloadcms/next/withPayload'
import { markets } from './src/i18n/markets.mjs'
import { localizedRewrites } from './src/i18n/routes.mjs'

/** @type {import('next').NextConfig} */
// Ancien site → nouveau site. Chaque adresse est redirigée avec et sans le préfixe /fr
// (les articles du blog contiennent encore des liens en /fr/services/…).
const OLD_SITE = {
  '/services': '/ameliorer-un-produit',
  '/services/audit-ux': '/ameliorer-un-produit/audit-ux',
  '/services/design-system': '/ameliorer-un-produit/design-system',
  '/services/maquettes': '/ameliorer-un-produit/demo-commerciale',
  '/services/gamification': '/ameliorer-un-produit/onboarding',
  '/services/partenaires': '/tarifs',
  '/services/product-builder': '/creer-un-logiciel',
  '/outils/diagnostic-produit': '/ameliorer-un-produit/audit-ux',
  '/portfolio': '/realisations',
  '/outils': '/outils/e-book-gestion-couleurs-saas',
  '/outils/consultation': '/contact',
  '/outils/newsletter': '/fr/blog',
  '/agence': '/agence',
  '/contact': '/contact',
  '/tarifs': '/tarifs',
  '/mentions-legales': '/mentions-legales',
  '/outils/e-book-gestion-couleurs-saas': '/outils/e-book-gestion-couleurs-saas',
}
// Anciennes adresses anglaises non couvertes par la liste plus bas (citées dans des articles du blog).
const OLD_SITE_EN = {
  '/en/services': '/en/improve-a-product',
  '/services/en/ux-audit': '/en/improve-a-product/ux-audit',
  '/en/services/partners': '/en/pricing',
  '/en/tools': '/en/resources/saas-color-ebook',
  '/en/tools/consultation/:path*': '/en/contact',
  '/en/services/product-builder': '/en/build-software',
  '/en/tools/product-diagnostic': '/en/improve-a-product/ux-audit',
}
function oldSiteRedirects() {
  return [
    ...Object.entries(OLD_SITE).flatMap(([from, to]) => [
      ...(from === to ? [] : [{ source: from, destination: to, permanent: true }]),
      { source: '/fr' + from, destination: to, permanent: true },
    ]),
    ...Object.entries(OLD_SITE_EN).map(([source, destination]) => ({ source, destination, permanent: true })),
  ]
}

const nextConfig = {
  experimental: {
    agentUpgrade: 'security',
    globalNotFound: true,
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
      { source: '/blog', destination: '/fr/blog', permanent: true },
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
      // Anciennes adresses de l'ancien site (EN)
      { source: '/en/agency', destination: '/en/studio', permanent: true },
      { source: '/en/legal-notices', destination: '/en/legal-notice', permanent: true },
      { source: '/en/portfolio', destination: '/en/work', permanent: true },
      { source: '/en/services/ux-audit', destination: '/en/improve-a-product/ux-audit', permanent: true },
      { source: '/en/services/mockups', destination: '/en/improve-a-product/sales-demo', permanent: true },
      { source: '/en/services/design-system', destination: '/en/improve-a-product/design-system', permanent: true },
      { source: '/en/services/gamification', destination: '/en/improve-a-product/onboarding', permanent: true },
      { source: '/en/tools/consultation', destination: '/en/contact', permanent: true },
      { source: '/en/tools/e-book-saas-color-management', destination: '/en/resources/saas-color-ebook', permanent: true },
      { source: '/en/tools/newsletter', destination: '/en/blog', permanent: true },
      {
        source: '/gamification',
        destination: '/ameliorer-un-produit/onboarding',
        permanent: true,
      },
      // Adresses de l'ancien site (sitemap de www.merveilleux.design, déc. 2026), avec ou sans /fr
      ...oldSiteRedirects(),
    ]
  },
}

export default withPayload(nextConfig)

