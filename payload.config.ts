import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { payloadMcp } from '@/plugins/mcp'
import { sharpTransformer } from '@payloadcms/transformer-sharp'
import path from 'path'
import { fileURLToPath } from 'url'

// Collections
import { Users } from '@/collections/Users'
import { Media } from '@/collections/Media'
import { Pages } from '@/collections/Pages'
import { Articles } from '@/collections/Articles'
import { Categories } from '@/collections/Categories'
import { Tags } from '@/collections/Tags'
import { Authors } from '@/collections/Authors'
import { ArticleCTAs } from '@/collections/ArticleCTAs'
import { BookingHosts } from '@/collections/BookingHosts'
import { Reservations } from '@/collections/Reservations'

// Globals
import { SiteSettings } from '@/globals/SiteSettings'
import { Navigation } from '@/globals/Navigation'
import { Footer } from '@/globals/Footer'

import { migrations } from './src/migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    components: {
      beforeLogin: ['@/components/BeforeLogin'],
      graphics: {
        Logo: '@/components/AdminLogo',
        Icon: '@/components/AdminLogo',
      },
    },
    importMap: {
      baseDir: dirname,
    },
    meta: {
      titleSuffix: ' | Merveilleux Design',
      icons: [
        {
          rel: 'icon',
          type: 'image/png',
          url: '/favicon.ico',
        },
      ],
    },
  },

  collections: [
    Users,
    Media,
    Pages,
    Articles,
    Categories,
    Tags,
    Authors,
    ArticleCTAs,
    BookingHosts,
    Reservations,
  ],

  globals: [
    SiteSettings,
    Navigation,
    Footer,
  ],

  editor: lexicalEditor(),

  secret: process.env.PAYLOAD_SECRET || 'CHANGE-ME-IN-PRODUCTION-32-chars-min',

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || process.env.DATABASE_URL || '',
      ssl: {
        rejectUnauthorized: false,
      },
    },
    // Structure de la base : jamais poussée automatiquement, uniquement par les migrations commitées.
    push: false,
    migrationDir: path.resolve(dirname, 'src/migrations'),
    // En production, les migrations manquantes sont appliquées au démarrage du site.
    prodMigrations: migrations,
  }),

  upload: {
    transformers: [
      sharpTransformer({
        collections: {
          media: {
            variants: [
              {
                name: 'thumbnail',
                width: 300,
              },
              {
                name: 'small',
                width: 600,
              },
              {
                name: 'medium',
                width: 1024,
              },
              {
                name: 'large',
                width: 1920,
              },
              {
                name: 'og',
                width: 1200,
                height: 630,
                crop: 'centre',
              },
            ],
          },
        },
      }),
    ],
  },

  plugins: [
    seoPlugin({
      collections: ['pages', 'articles'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) => `${doc?.title} | merveilleUX`,
      generateDescription: ({ doc }) => doc?.meta?.description || '',
      generateURL: ({ doc, collectionSlug, locale }) => {
        const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.merveilleux.design'
        if (collectionSlug === 'articles') {
          return `${baseUrl}/${locale === 'en' ? 'en' : 'fr'}/blog/article/${doc?.slug}`
        }
        return `${baseUrl}/${doc?.slug || ''}`
      },
    }),
    payloadMcp,
  ],

  // Internationalization — FR primary, EN secondary
  localization: {
    locales: [
      {
        label: 'Français',
        code: 'fr',
      },
      {
        label: 'English',
        code: 'en',
      },
    ],
    defaultLocale: 'fr',
    fallback: true,
  },
})
