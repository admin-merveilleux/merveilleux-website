import { getPayload } from 'payload'
import config from '@payload-config'
import { hasPage, loadCopy, pageUrl } from '@/i18n/copy'
import { SITE_URL, type MarketId } from '@/i18n/markets'

/**
 * /llms.txt : un résumé du site pour les assistants IA (format proposé sur llmstxt.org).
 * Il dit en quelques lignes qui on est, puis donne les pages qui comptent, avec leur description.
 * Tout vient de la copy du site (titres et descriptions des pages) et des articles publiés :
 * rien à mettre à jour à la main quand une page change.
 */
// Lu à la demande : la base n'est pas joignable à la construction.
export const dynamic = 'force-dynamic'

const clean = (t: unknown) => String(t ?? '').split(' | ')[0].trim()

function link(id: string, market: MarketId) {
  if (!hasPage(id, market)) return ''
  const c = loadCopy(id, market)
  if (c['meta.noindex'] === true) return ''
  return `- [${clean(c['meta.title'])}](${SITE_URL}${pageUrl(id, market)}): ${String(c['meta.description'] ?? '').trim()}\n`
}

const section = (title: string, ids: string[], market: MarketId) => {
  const lines = ids.map((id) => link(id, market)).join('')
  return lines ? `\n## ${title}\n\n${lines}` : ''
}

async function articles(locale: 'fr' | 'en') {
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'articles',
      locale,
      fallbackLocale: false,
      where: { _status: { equals: 'published' } },
      sort: '-publishDate',
      limit: 200,
      depth: 0,
      select: { title: true, slug: true, meta: true },
    } as any)
    return (docs as { title?: string; slug?: string; meta?: { description?: string } }[])
      .filter((a) => a.slug && a.title)
      .map((a) => {
        const d = a.meta?.description ? `: ${a.meta.description.trim()}` : ''
        return `- [${a.title}](${SITE_URL}/${locale}/blog/article/${encodeURIComponent(a.slug!)})${d}\n`
      })
      .join('')
  } catch (e) {
    console.error('[llms.txt] articles du blog indisponibles', e)
    return ''
  }
}

export async function GET() {
  const fr: MarketId = 'fr-FR'
  const en: MarketId = 'en'
  const home = loadCopy('home', fr)
  const [blogFr, blogEn] = await Promise.all([articles('fr'), articles('en')])

  const body = `# merveilleUX

> ${String(home['meta.description'] ?? '').trim()}

merveilleUX (Merveilleux Design SAS, SIREN 983 067 737) est un studio produit fondé en 2024 à Lyon, avec un associé à Paris. Il conçoit et développe des logiciels sur mesure (logiciels métier, applications web, SaaS B2B) et améliore l'UX des logiciels existants (audit UX, refonte, onboarding, design system), puis les héberge et les maintient. Les clients travaillent en direct avec les deux associés : Célestin Lebéhot (stratégie, métier, rentabilité) et Jessy Nankou (conception produit, direction artistique, design system). Le studio est agréé Crédit d'Impôt Innovation (CII). Il travaille en français et en anglais, en France, en Belgique, en Suisse, au Canada et à distance partout ailleurs. Les prix de départ sont publics sur la page Tarifs.

Contact : hello@merveilleux.design · prise de rendez-vous : ${SITE_URL}/contact
${section('Créer un logiciel', ['creer-un-logiciel', 'creer-un-logiciel/logiciel-metier', 'creer-un-logiciel/remplacer-excel', 'creer-un-logiciel/vendre-en-ligne', 'creer-un-logiciel/maintenance'], fr)}${section('Améliorer un produit existant', ['ameliorer-un-produit', 'ameliorer-un-produit/audit-ux', 'ameliorer-un-produit/refonte-ux', 'ameliorer-un-produit/onboarding', 'ameliorer-un-produit/demo-commerciale', 'ameliorer-un-produit/design-system'], fr)}${section('Le studio', ['agence', 'agence-lyon', 'agence-paris', 'realisations', 'tarifs', 'faq', 'contact'], fr)}${section('Ressources', ['outils/e-book-gestion-couleurs-saas'], fr)}${blogFr ? `\n## Blog (français)\n\n${blogFr}` : ''}
## English
${section('Build software', ['creer-un-logiciel', 'creer-un-logiciel/logiciel-metier', 'creer-un-logiciel/remplacer-excel', 'creer-un-logiciel/vendre-en-ligne', 'creer-un-logiciel/maintenance'], en).replace('\n## ', '\n### ')}${section('Improve an existing product', ['ameliorer-un-produit', 'ameliorer-un-produit/audit-ux', 'ameliorer-un-produit/refonte-ux', 'ameliorer-un-produit/onboarding', 'ameliorer-un-produit/demo-commerciale', 'ameliorer-un-produit/design-system'], en).replace('\n## ', '\n### ')}${section('The studio', ['agence', 'realisations', 'tarifs', 'faq', 'contact'], en).replace('\n## ', '\n### ')}${blogEn ? `\n### Blog (English)\n\n${blogEn}` : ''}
## Optional

- [Mentions légales](${SITE_URL}/mentions-legales)
- [Politique de confidentialité](${SITE_URL}/politique-de-confidentialite)
- [Sitemap](${SITE_URL}/sitemap.xml)
`

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  })
}
