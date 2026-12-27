import { AUTHOR_PROFILES, authorPath } from '@/lib/author-profiles'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'
import { routes } from '@/i18n/routes.mjs'
import { markets, SITE_URL, internationalMarket, type MarketId } from '@/i18n/markets'
import { hasPage, loadCopy, pageUrl } from '@/i18n/copy'

// Lu à la demande : la base n'est pas joignable à la construction.
export const dynamic = 'force-dynamic'

const ids = Object.keys(routes)
const marketIds = Object.keys(markets) as MarketId[]

/** Les mêmes versions linguistiques que les balises hreflang de chaque page (voir pageMetadata). */
function alternates(id: string) {
  const languages: Record<string, string> = {}
  for (const m of marketIds) if (hasPage(id, m)) languages[markets[m].hreflang] = SITE_URL + pageUrl(id, m)
  if (hasPage(id, 'fr-FR')) languages.fr = SITE_URL + pageUrl(id, 'fr-FR')
  languages['x-default'] = SITE_URL + pageUrl(id, hasPage(id, internationalMarket) ? internationalMarket : 'fr-FR')
  return languages
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = []
  for (const id of ids) {
    const languages = alternates(id)
    for (const m of marketIds) {
      if (!hasPage(id, m) || loadCopy(id, m)['meta.noindex'] === true) continue
      pages.push({
        url: SITE_URL + pageUrl(id, m),
        changeFrequency: 'monthly',
        priority: id === 'home' ? 1 : m === 'fr-FR' ? 0.8 : 0.5,
        alternates: { languages },
      })
    }
  }

  // Blog : les deux listes et les articles publiés dans chaque langue, reliés entre eux (hreflang).
  const blog = { fr: `${SITE_URL}/fr/blog`, en: `${SITE_URL}/en/blog`, 'x-default': `${SITE_URL}/en/blog` }
  for (const l of ['fr', 'en'] as const) pages.push({ url: blog[l], changeFrequency: 'weekly', priority: 0.7, alternates: { languages: blog } })
  // Pages auteur, reliées entre FR et EN.
  for (const profile of AUTHOR_PROFILES) {
    const languages = {
      fr: SITE_URL + authorPath('fr', profile.slug),
      en: SITE_URL + authorPath('en', profile.slug),
      'x-default': SITE_URL + authorPath('en', profile.slug),
    }
    for (const l of ['fr', 'en'] as const) pages.push({ url: languages[l], changeFrequency: 'monthly', priority: 0.5, alternates: { languages } })
  }
  try {
    const payload = await getPayload({ config })
    const byLocale = async (locale: 'fr' | 'en') => {
      const { docs } = await payload.find({
        collection: 'articles',
        locale,
        fallbackLocale: false,
        where: { _status: { equals: 'published' } },
        limit: 1000,
        depth: 0,
        select: { slug: true, updatedAt: true },
      } as any)
      return new Map((docs as { id: number; slug?: string; updatedAt?: string }[]).filter((a) => a.slug).map((a) => [a.id, a]))
    }
    const found = { fr: await byLocale('fr'), en: await byLocale('en') }
    const url = (l: 'fr' | 'en', slug: string) => `${SITE_URL}/${l}/blog/article/${encodeURIComponent(slug)}`
    for (const l of ['fr', 'en'] as const) {
      for (const [id, a] of found[l]) {
        const languages: Record<string, string> = {}
        for (const o of ['fr', 'en'] as const) {
          const d = found[o].get(id)
          if (d?.slug) languages[o] = url(o, d.slug)
        }
        languages['x-default'] = languages.en ?? url(l, a.slug!)
        pages.push({
          url: url(l, a.slug!),
          lastModified: a.updatedAt ? new Date(a.updatedAt) : undefined,
          changeFrequency: 'yearly',
          priority: l === 'fr' ? 0.6 : 0.5,
          ...(Object.keys(languages).length > 2 ? { alternates: { languages } } : {}),
        })
      }
    }
  } catch (e) {
    console.error('[sitemap] articles du blog indisponibles', e)
  }
  return pages
}
