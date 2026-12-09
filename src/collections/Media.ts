import type { CollectionConfig } from 'payload'
import { anyone } from '@/access/anyone'
import { authenticated } from '@/access/authenticated'
import path from 'path'
import { fileURLToPath } from 'url'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Média',
    plural: 'Médiathèque',
  },
  admin: {
    group: 'Contenu',
  },
  access: {
    create: authenticated,
    read: anyone,
    update: authenticated,
    delete: authenticated,
  },
  upload: {
    // En production (Coolify) UPLOAD_DIR pointe vers un volume persistant ;
    // en local, les fichiers vont dans public/media.
    staticDir: process.env.UPLOAD_DIR || path.resolve(dirname, '../../public/media'),
    adminThumbnail: ({ doc }) => (doc?.url as string) || null,
    mimeTypes: ['image/*', 'application/pdf', 'image/svg+xml'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texte alternatif (SEO / Accessibilité)',
      required: false,
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Légende',
    },
  ],
}
