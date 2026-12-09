import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/i18n/markets'

/**
 * robots.txt : ce que les robots des moteurs de recherche peuvent parcourir.
 * Tout le site public est ouvert ; on ferme seulement ce qui n'a rien à faire dans Google.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin', // back-office Payload
        '/api/', // formulaires, réservations, médias bruts
        '/l/', // routes internes des marchés (les vraies adresses sont /en/…, /fr-be/…)
        '/login',
        '/auth/',
        '/geo', // détection du pays pour le bandeau de suggestion
        '/downloads/', // l'e-book PDF : on le donne contre une adresse e-mail
        '/*?mx-ignore', // drapeau « ne pas me compter » de l'équipe (aucun lien ne pointe dessus)
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
