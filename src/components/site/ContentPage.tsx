import type { Metadata } from 'next'
import Script from 'next/script'
import { jsonLd, pageMetadata, renderSprite, renderTemplate } from '@/i18n/copy'
import { defaultMarket, type MarketId } from '@/i18n/markets'
import { SiteFooter, SiteNav } from './SiteChrome'

/**
 * Pages du site (accueil, offres, réalisations, tarifs, studio…).
 * Structure : src/content/templates/<page>.html — texte : src/content/copy/<lang>/<page>.json.
 */
export function contentMetadata(slug: string, market: MarketId = defaultMarket): Metadata {
  return pageMetadata(slug, market)
}

export function ContentPage({ slug, market = defaultMarket }: { slug: string; market?: MarketId }) {
  const html = renderTemplate(slug, market)
  const isHome = slug === 'home'
  // Pages à partager par lien (rdv/*) : seules, sans en-tête ni pied de page.
  const bare = slug.startsWith('rdv/')
  return (
    <>
      {bare ? <div dangerouslySetInnerHTML={{ __html: renderSprite() }} /> : <SiteNav market={market} page={slug} />}
      {isHome ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <main className="pg" data-page={slug} dangerouslySetInnerHTML={{ __html: html }} />
      )}
      {jsonLd(slug, market).map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      ))}
      {bare ? null : <SiteFooter market={market} page={slug} />}
      <Script src={isHome ? '/home/js/home.js' : '/home/js/pages.js'} strategy="afterInteractive" />
    </>
  )
}
