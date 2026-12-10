import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/i18n/markets'

/** Ce qui n'a rien à faire dans un moteur ou une IA. */
const PRIVATE = [
  '/admin', // back-office Payload
  '/api/', // formulaires, réservations, médias bruts
  '/l/', // routes internes des marchés (les vraies adresses sont /en/…, /fr-be/…)
  '/login',
  '/auth/',
  '/geo', // détection du pays pour le bandeau de suggestion
  '/downloads/', // l'e-book PDF : on le donne contre une adresse e-mail
  '/*?mx-ignore', // drapeau « ne pas me compter » de l'équipe (aucun lien ne pointe dessus)
]

/**
 * Robots des IA, nommés un par un pour dire clairement qu'ils sont les bienvenus (décision du 10/12/2026 :
 * on veut être cité par les assistants, entraînement compris). Chacun reçoit les mêmes interdictions que les autres.
 *   - recherche et réponses en direct : OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, Claude-SearchBot, Claude-User…
 *   - entraînement des modèles : GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot (Common Crawl), Meta-ExternalAgent…
 */
const AI_BOTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'meta-externalagent',
  'Meta-ExternalFetcher',
  'MistralAI-User',
  'DuckAssistBot',
  'CCBot',
]

/** robots.txt : tout le site public est ouvert, aux moteurs comme aux IA. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: '/', disallow: PRIVATE },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
