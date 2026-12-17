import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import type { Metadata } from 'next'
import { SITE_URL } from '@/i18n/markets'
import { routes } from '@/i18n/routes.mjs'
import { ogImageUrl, shareMetadata } from '@/i18n/copy'
import { AUTHOR_AVATARS, AUTHOR_COLORS, authorName as displayName, authorRole as displayRole } from '@/lib/authors'
import { authorPath, profileByName } from '@/lib/author-profiles'

export const revalidate = 3600

const customConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  upload: ({ node }) => {
    const uploadDoc = (node as any).value
    if (!uploadDoc || typeof uploadDoc !== 'object') return null

    const url = getMediaUrl(uploadDoc.url)
    const alt = (node as any).fields?.alt || uploadDoc.alt || ''
    const isSvg = url.endsWith('.svg')

    return (
      <figure className="article-figure">
        <img src={url} alt={alt} className={isSvg ? 'is-svg' : undefined} />
        {alt && (
          <figcaption>
            {alt}
          </figcaption>
        )}
      </figure>
    )
  },
})

const decodeSlug = (raw: string) => {
  try {
    return decodeURIComponent(raw).normalize('NFC')
  } catch {
    return raw
  }
}

/** Lien vers la page auteur quand elle existe, sinon simple conteneur. */
const Wrap = ({ href, children }: { href: string | null; children: React.ReactNode }) =>
  href ? (
    <Link href={href} className="author-byline-link" tabIndex={-1} aria-hidden="true">
      {children}
    </Link>
  ) : (
    <>{children}</>
  )

const articleUrl = (locale: 'fr' | 'en', slug: string) => `${SITE_URL}/${locale}/blog/article/${encodeURIComponent(slug)}`

/** Slug publié du même article dans l'autre langue (null si l'article n'y existe pas ou n'y est pas publié). */
async function otherSlug(payload: Awaited<ReturnType<typeof getPayload>>, id: number | string, locale: 'fr' | 'en') {
  try {
    const doc = (await payload.findByID({ collection: 'articles', id, locale, fallbackLocale: false, depth: 0 } as any)) as any
    return doc?._status === 'published' && doc?.slug ? (doc.slug as string) : null
  } catch {
    return null
  }
}

/** Titre, description et adresse canonique propres à chaque article (champs SEO de Payload, sinon titre et intro). */
export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug: rawSlug } = await params
  const slug = decodeSlug(rawSlug)
  const currentLocale = (locale === 'en' ? 'en' : 'fr') as 'fr' | 'en'
  try {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'articles', locale: currentLocale, where: { slug: { equals: slug } }, depth: 1, limit: 1 })
    const a = docs[0] as any
    if (!a) return { title: 'Page introuvable | merveilleUX', robots: { index: false } }
    const title = a.meta?.title || `${a.title} | merveilleUX`
    const description = a.meta?.description || (a.intro ? String(a.intro).slice(0, 160) : undefined)
    // Image de partage : celle du champ SEO si elle est renseignée, sinon l'image principale de l'article.
    // Les SVG ne s'affichent pas sur les réseaux sociaux : dans ce cas on garde l'image par défaut.
    const pick = (m: any) => (typeof m === 'object' && m?.url && !/\.svg(\?|$)/i.test(m.url) ? getMediaUrl(m.url) : undefined)
    const own = pick(a.meta?.image) ?? pick(a.mainImage)
    const market = currentLocale === 'en' ? 'en' : 'fr-FR'
    // Image de l'article si elle existe, sinon l'image de partage par défaut (A).
    const image = own ? (own.startsWith('/') ? SITE_URL + own : own) : ogImageUrl(market)
    const url = articleUrl(currentLocale, slug)
    // Chaque langue est canonique sur elle-même et déclare sa version dans l'autre langue (hreflang).
    const otherLocale = currentLocale === 'en' ? 'fr' : 'en'
    const other = await otherSlug(payload, a.id, otherLocale)
    const languages: Record<string, string> = { [currentLocale]: url }
    if (other) languages[otherLocale] = articleUrl(otherLocale, other)
    languages['x-default'] = languages.en ?? url
    return {
      title,
      description,
      alternates: { canonical: url, ...(other ? { languages } : {}) },
      ...shareMetadata({ title, description: description ?? '', url, market, image, type: 'article' }),
    }
  } catch {
    return {}
  }
}

/**
 * L'adresse du bouton d'un encart n'est pas traduite dans Payload : on la convertit vers la langue de la page
 * quand elle correspond à une page du site (ex. /en/improve-a-product/onboarding → /ameliorer-un-produit/onboarding en FR).
 */
function localizeCtaUrl(url: string, locale: 'fr' | 'en'): string {
  if (!url.startsWith('/')) return url
  const [pathPart, hash = ''] = url.split('#')
  const path = pathPart.replace(/^\/en(?=\/|$)/, '') || '/'
  const r = Object.values(routes as Record<string, { fr: string; en: string }>).find((x) => x.fr === path || x.en === path)
  if (!r) return url
  const out = locale === 'en' ? (r.en === '/' ? '/en' : '/en' + r.en) : r.fr
  return hash ? `${out}#${hash}` : out
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug: rawSlug } = await params
  // Next transmet le segment encodé (é → %C3%A9) : on le décode pour retrouver les slugs accentués.
  const slug = decodeSlug(rawSlug)
  const currentLocale = (locale === 'en' ? 'en' : 'fr') as 'fr' | 'en'

  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'articles',
    locale: currentLocale,
    where: {
      slug: { equals: slug },
    },
    depth: 2,
    limit: 1,
  })

  if (!docs || docs.length === 0) {
    notFound()
  }

  const article = docs[0]

  const mainImg = typeof article.mainImage === 'object' && article.mainImage ? article.mainImage : null
  const coverUrl = mainImg ? getMediaUrl(mainImg.url) : null
  const coverAlt = article.altImage || mainImg?.alt || article.title

  const category = Array.isArray(article.categories) && article.categories[0] && typeof article.categories[0] === 'object'
    ? article.categories[0].name
    : 'UX Design'

  const author = typeof article.author === 'object' && article.author ? article.author : null
  const en = currentLocale === 'en'
  const authorKey = author?.name || 'Jessy Nankou'
  // Nom et rôle saisis en français dans Payload : sans accents et traduits pour le blog anglais.
  const authorName = displayName(authorKey, en)
  const profile = profileByName(authorKey)
  // Rôle : celui du site (page auteur) quand l'auteur a un profil, sinon celui saisi dans Payload.
  const authorRole = profile ? profile[currentLocale].role : displayRole(author?.role || 'Associé', en)
  const authorHref = profile ? authorPath(currentLocale, profile.slug) : null

  const dateStr = article.publishDate
    ? new Date(article.publishDate).toLocaleDateString(currentLocale === 'en' ? 'en-GB' : 'fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null

  // Données structurées (E-E-A-T) : article, auteur, éditeur et fil d'Ariane.
  // dateModified = date de publication : updatedAt de Payload bouge à chaque import ou réenregistrement,
  // il ne dit pas si le contenu a vraiment été revu.
  const url = articleUrl(currentLocale, slug)
  const abs = (u: string) => (u.startsWith('/') ? SITE_URL + u : u)
  const avatarSrc =
    typeof author?.avatar === 'object' && author.avatar?.url ? getMediaUrl(author.avatar.url) : AUTHOR_AVATARS[authorKey]
  const authorAvatar = avatarSrc ? abs(avatarSrc) : undefined
  const meta = (article as any).meta
  const description = meta?.description || (article.intro ? String(article.intro).slice(0, 300) : undefined)
  const image = coverUrl ? abs(coverUrl) : ogImageUrl(en ? 'en' : 'fr-FR')
  const person = {
    '@type': 'Person',
    name: authorName,
    jobTitle: authorRole,
    url: authorHref ? SITE_URL + authorHref : `${SITE_URL}${en ? '/en/studio' : '/agence'}`,
    ...(profile ? { '@id': `${SITE_URL}${authorPath('fr', profile.slug)}#person` } : {}),
    ...(authorAvatar ? { image: authorAvatar } : {}),
    ...(author?.linkedinUrl ? { sameAs: [author.linkedinUrl] } : {}),
    ...(author?.bio ? { description: author.bio } : {}),
    worksFor: { '@id': `${SITE_URL}/#studio` },
  }
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: article.title,
      ...(description ? { description } : {}),
      image,
      url,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      inLanguage: en ? 'en' : 'fr-FR',
      articleSection: category,
      ...(article.publishDate ? { datePublished: article.publishDate, dateModified: article.publishDate } : {}),
      author: person,
      publisher: {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#studio`,
        name: 'merveilleUX',
        url: `${SITE_URL}/`,
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.svg` },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: en ? 'Home' : 'Accueil', item: `${SITE_URL}${en ? '/en' : '/'}` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/${currentLocale}/blog` },
        { '@type': 'ListItem', position: 3, name: article.title, item: url },
      ],
    },
  ]

  const funnelLabels: Record<string, string> = en
    ? { tofu: 'Discovery', mofu: 'Method', bofu: 'Decision' }
    : { tofu: 'Découverte', mofu: 'Méthode', bofu: 'Décision' }

  // Resolve CTA (either custom CTA on article or default according to funnel segment)
  let cta: any = null
  const customCtaProp = (article as any).cta
  if (customCtaProp && typeof customCtaProp === 'object') {
    cta = customCtaProp
  } else if (customCtaProp && typeof customCtaProp === 'number') {
    try {
      cta = await payload.findByID({
        collection: 'article-ctas',
        id: customCtaProp,
        locale: currentLocale,
      })
    } catch {
      cta = null
    }
  }

  if (!cta) {
    const funnelToMatch = article.funnel || 'mofu'
    try {
      const { docs: ctaDocs } = await payload.find({
        collection: 'article-ctas',
        locale: currentLocale,
        where: {
          and: [
            { isActive: { equals: true } },
            {
              or: [
                { funnel: { equals: funnelToMatch } },
                { funnel: { equals: 'all' } },
              ],
            },
          ],
        },
        limit: 10,
      })

      if (ctaDocs && ctaDocs.length > 0) {
        const articleIdNum = typeof article.id === 'number' ? article.id : 0
        const selectedIndex = articleIdNum % ctaDocs.length
        cta = ctaDocs[selectedIndex]
      }
    } catch (err) {
      console.error('Error fetching CTA:', err)
    }
  }

  return (
    <article className="container article-container">
      {jsonLd.map((data, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
        />
      ))}
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link href={`/${currentLocale}/blog`}>
          {currentLocale === 'en' ? 'Blog' : 'Blog'}
        </Link>
        <svg className="i"><use href="#i-chevron-right" /></svg>
        <span>{category}</span>
      </nav>

      <header className="article-header">
        <div className="article-tags-bar">
          <span className="card-category">{category}</span>
          {article.funnel && (
            <span className="tag-funnel">
              {funnelLabels[article.funnel] || article.funnel}
            </span>
          )}
          {article.readingTime && (
            <span className="card-time">
              <svg className="i"><use href="#i-clock" /></svg>{article.readingTime} {en ? 'min read' : 'min de lecture'}
            </span>
          )}
        </div>

        <h1 className="article-h1">{article.h1Tag || article.title}</h1>

        <div className="article-author-bar">
          <Wrap href={authorHref}>
            {avatarSrc ? (
              <span className="author-photo" style={{ '--c': AUTHOR_COLORS[authorKey] ?? 'var(--highlight)' } as React.CSSProperties}>
                <img src={avatarSrc} alt={authorName} width={52} height={52} />
                <i className="presence" aria-hidden="true" />
              </span>
            ) : (
              <div className="author-avatar">{authorName.charAt(0)}</div>
            )}
          </Wrap>
          <div>
            <div className="author-info-name">
              {authorHref ? (
                <Link href={authorHref} className="author-byline-link" rel="author">
                  {authorName}
                </Link>
              ) : (
                authorName
              )}
            </div>
            <div className="author-info-meta">
              {authorRole}{' '}
              {dateStr && (
                <>
                  • {en ? 'Published on' : 'Publié le'} <time dateTime={article.publishDate ?? undefined}>{dateStr}</time>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Cover Image */}
      {coverUrl && (
        <div className="article-cover glass">
          <img src={coverUrl} alt={coverAlt} />
        </div>
      )}

      {/* Intro / Chapeau */}
      {article.intro && (
        <div className="article-chapeau">
          {article.intro}
        </div>
      )}

      {/* Lexical Rich Text Body */}
      {article.content && (
        <div className="rich-text-content">
          <RichText data={article.content} converters={customConverters} />
        </div>
      )}

      {/* Call To Action Encart (Article-CTA) */}
      {cta && (cta.title || cta.subtitle || cta.text) && (
        <aside className="article-cta-box glass" aria-label="Call to action">
          {cta.badge && <span className="article-cta-badge">{cta.badge}</span>}
          {cta.title && <p className="article-cta-title">{cta.title}</p>}
          {cta.subtitle && <h3 className="article-cta-heading">{cta.subtitle}</h3>}
          {cta.text && <p className="article-cta-text">{cta.text}</p>}
          {cta.buttonText && cta.buttonUrl && (
            <a
              href={localizeCtaUrl(cta.buttonUrl, currentLocale)}
              className="btn btn--primary article-cta-btn"
              target={cta.buttonUrl.startsWith('http') ? '_blank' : undefined}
              rel={cta.buttonUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {cta.buttonText} <svg className="i"><use href="#i-arrow-right" /></svg>
            </a>
          )}
        </aside>
      )}

      {/* Footer / Navigation */}
      <div className="article-back-nav">
        <Link href={`/${currentLocale}/blog`} className="btn btn--glass btn--sm btn-back">
          <svg className="i"><use href="#i-arrow-left" /></svg>{currentLocale === 'en' ? 'Back to all articles' : 'Retour à tous les articles'}
        </Link>

        <Link href="/admin/collections/articles" className="btn-admin small">
          Éditer dans Payload <svg className="i"><use href="#i-arrow-up-right" /></svg>
        </Link>
      </div>
    </article>
  )
}
