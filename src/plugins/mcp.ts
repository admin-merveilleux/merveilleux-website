import { mcpPlugin } from '@payloadcms/plugin-mcp'

/**
 * Serveur MCP de Payload, exposé sur POST /api/mcp.
 *
 * Authentification : celle de Payload (clé API d'un utilisateur, header
 * `Authorization: users API-Key <clé>`). Les actions s'exécutent avec les droits
 * de cet utilisateur.
 *
 * Par défaut, le plugin expose TOUTES les collections avec TOUS les outils
 * (suppression comprise). On ferme donc tout explicitement, puis on n'ouvre que
 * lecture + création + modification sur le contenu éditorial. Aucune suppression.
 */

// Outils de lecture
const READ_TOOLS = [
  'find',
  'count',
  'findDistinct',
  'getCollectionSchema',
  'findVersions',
  'findVersionByID',
  'countVersions',
] as const

// Outils d'écriture autorisés (getUploadInstructions = envoi de fichiers en deux temps)
const WRITE_TOOLS = ['create', 'update', 'getUploadInstructions'] as const

// Outils jamais exposés
const BLOCKED_TOOLS = ['delete', 'duplicate', 'restoreVersion'] as const

// Outils propres aux collections d'authentification (login, reset de mot de passe…)
const AUTH_TOOLS = ['auth', 'forgotPassword', 'login', 'resetPassword', 'unlock', 'verify'] as const

const off = (keys: readonly string[]) => Object.fromEntries(keys.map((k) => [k, false]))

const editable = (description: string) => ({
  description,
  tools: off(BLOCKED_TOOLS),
})

const hidden = {
  tools: off([...READ_TOOLS, ...WRITE_TOOLS, ...BLOCKED_TOOLS, ...AUTH_TOOLS]),
}

const readOnlyGlobal = (description: string) => ({
  description,
  tools: off(['update', 'restoreGlobalVersion']),
})

export const payloadMcp = mcpPlugin({
  collections: {
    articles: editable(
      'Articles du blog merveilleUX (FR/EN, champ `locale`). `mainImage` = id d’un document Media, `content` = Lexical.',
    ),
    media: editable(
      'Images et fichiers du site. Pour ajouter une image : getUploadInstructions puis createDocuments avec file { source: "uploadReference" }, ou base64 pour un petit fichier.',
    ),
    pages: editable('Pages du site.'),
    categories: editable('Catégories des articles.'),
    tags: editable('Étiquettes des articles.'),
    authors: editable('Auteurs des articles.'),
    'article-ctas': editable('Appels à l’action insérés dans les articles.'),

    // Données personnelles ou sensibles : jamais exposées
    users: hidden,
    reservations: hidden,
    'booking-hosts': hidden,
  },
  globals: {
    'site-settings': readOnlyGlobal('Réglages généraux du site (lecture seule).'),
    navigation: readOnlyGlobal('Navigation du site (lecture seule).'),
    footer: readOnlyGlobal('Pied de page du site (lecture seule).'),
  },
  mcp: {
    // Les images envoyées en base64 comptent dans cette limite
    maxRequestBodySize: 10 * 1024 * 1024,
  },
})
