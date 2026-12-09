import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@payload-config'
import { routes } from '@/i18n/routes.mjs'
import { markets, SITE_URL, internationalMarket, type MarketId } from '@/i18n/markets'
import { hasPage, loadCopy, pageUrl } from '@/i18n/copy'

export const revalidate = 3600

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

  // Blog : la liste et les articles publiés, dans chaque langue.
  try {
    const payload = await getPayload({ config })
    for (const locale of ['fr', 'en'] as const) {
      pages.push({ url: `${SITE_URL}/${locale}/blog`, changeFrequency: 'weekly', priority: 0.7 })
      const { docs } = await payload.find({
        collection: 'articles',
        locale,
        where: { _status: { equals: 'published' } },
        limit: 1000,
        depth: 0,
        select: { slug: true, updatedAt: true },
      })
      for (const a of docs as { slug?: string; updatedAt?: string }[]) {
        if (!a.slug) continue
        pages.push({
          url: `${SITE_URL}/${locale}/blog/article/${encodeURIComponent(a.slug)}`,
          lastModified: a.updatedAt ? new Date(a.updatedAt) : undefined,
          changeFrequency: 'yearly',
          priority: 0.6,
        })
      }
    }
  } catch (e) {
    console.error('[sitemap] articles du blog indisponibles', e)
  }
  return pages
}
