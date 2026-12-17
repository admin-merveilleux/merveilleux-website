import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Metadata } from 'next'
import { SITE_URL } from '@/i18n/markets'
import { ogImageUrl, shareMetadata } from '@/i18n/copy'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import { AUTHOR_AVATARS, AUTHOR_COLORS, authorName } from '@/lib/authors'
import { AUTHOR_PROFILES, authorPath } from '@/lib/author-profiles'
import { ArticleCard } from '@/components/site/ArticleCard'

/** Segment d'URL de la page auteur selon la langue : /fr/blog/auteur/…, /en/blog/author/… */
export type AuthorSegment = 'auteur' | 'author'

const localeFor = (segment: AuthorSegment) => (segment === 'author' ? 'en' : 'fr')

function resolve(locale: string, segment: AuthorSegment, slug: string) {
  const l = localeFor(segment)
  if (locale !== l) return null
  const profile = AUTHOR_PROFILES.find((p) => p.slug === slug)
  return profile ? { locale: l as 'fr' | 'en', profile } : null
}

export function authorStaticParams(segment: AuthorSegment) {
  return AUTHOR_PROFILES.map((p) => ({ locale: localeFor(segment), slug: p.slug }))
}

export async function authorMetadata(locale: string, segment: AuthorSegment, slug: string): Promise<Metadata> {
  const r = resolve(locale, segment, slug)
  if (!r) return { title: 'Page introuvable | merveilleUX', robots: { index: false } }
  const { profile } = r
  const en = r.locale === 'en'
  const t = profile[r.locale]
  const name = authorName(profile.name, en)
  const title = `${name}, ${t.role.split(' · ')[1] ?? t.role} | merveilleUX`
  const description = t.bio[0]
  const url = SITE_URL + authorPath(r.locale, profile.slug)
  const languages = {
    fr: SITE_URL + authorPath('fr', profile.slug),
    en: SITE_URL + authorPath('en', profile.slug),
    'x-default': SITE_URL + authorPath('en', profile.slug),
  }
  const market = en ? 'en' : 'fr-FR'
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    ...shareMetadata({ title, description, url, market, image: ogImageUrl(market) }),
  }
}

export async function AuthorPage({ locale, segment, slug }: { locale: string; segment: AuthorSegment; slug: string }) {
  const r = resolve(locale, segment, slug)
  if (!r) notFound()
  const { profile } = r
  const en = r.locale === 'en'
  const t = profile[r.locale]
  const name = authorName(profile.name, en)
  const url = SITE_URL + authorPath(r.locale, profile.slug)

  const payload = await getPayload({ config })
  const { docs: authors } = await payload.find({
    collection: 'authors',
    where: { name: { equals: profile.name } },
    depth: 1,
    limit: 1,
  })
  const author: any = authors[0]
  const { docs: articles } = author
    ? await payload.find({
        collection: 'articles',
        locale: r.locale,
        where: { author: { equals: author.id } },
        depth: 1,
        limit: 200,
        sort: '-publishDate',
        select: {
          title: true,
          slug: true,
          intro: true,
          mainImage: true,
          categories: true,
          author: true,
          publishDate: true,
          readingTime: true,
        },
        populate: {
          media: { url: true, filename: true, alt: true },
          categories: { name: true },
          authors: { name: true },
        },
      })
    : { docs: [] as any[] }

  const avatar =
    typeof author?.avatar === 'object' && author.avatar?.url ? getMediaUrl(author.avatar.url) : AUTHOR_AVATARS[profile.name]
  const linkedin: string | undefined = author?.linkedinUrl || undefined
  const color = AUTHOR_COLORS[profile.name] ?? 'var(--highlight)'
  const hasFacts = Boolean(t.career?.length || t.education?.length || t.languages?.length)
  const abs = (u: string) => (u.startsWith('/') ? SITE_URL + u : u)
  const L = en
    ? { home: 'Home', expertise: 'Expertise', career: 'Career', education: 'Education', languages: 'Languages', articles: 'Articles by', crumb: 'Breadcrumb', book: 'Book 30 minutes', studio: 'Meet the studio' }
    : { home: 'Accueil', expertise: 'Expertises', career: 'Parcours', education: 'Formation', languages: 'Langues', articles: 'Les articles de', crumb: "Fil d'Ariane", book: 'Réserver 30 minutes', studio: 'Voir le studio' }

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      '@id': `${url}#page`,
      url,
      inLanguage: en ? 'en' : 'fr-FR',
      mainEntity: {
        '@type': 'Person',
        '@id': `${SITE_URL}${authorPath('fr', profile.slug)}#person`,
        name,
        jobTitle: t.role,
        description: t.bio[0],
        url,
        ...(avatar ? { image: abs(avatar) } : {}),
        ...(linkedin ? { sameAs: [linkedin] } : {}),
        worksFor: { '@id': `${SITE_URL}/#studio` },
        knowsAbout: t.expertise,
        ...(profile.alumniOf?.length
          ? { alumniOf: profile.alumniOf.map((n) => ({ '@type': 'EducationalOrganization', name: n })) }
          : {}),
        ...(t.languages?.length ? { knowsLanguage: en ? ['en', 'fr'] : ['fr', 'en'] } : {}),
        address: { '@type': 'PostalAddress', addressLocality: t.location.split(',')[0], addressCountry: 'FR' },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: L.home, item: `${SITE_URL}${en ? '/en' : '/'}` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/${r.locale}/blog` },
        { '@type': 'ListItem', position: 3, name, item: url },
      ],
    },
  ]

  return (
    <>
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
      ))}
      <div className="pg">
        <div className="breadcrumb container" role="navigation" aria-label={L.crumb}>
          <Link href={en ? '/en' : '/'}>{L.home}</Link> / <Link href={`/${r.locale}/blog`}>Blog</Link> / <span>{name}</span>
        </div>
      </div>

      <div className="container author-page">
        <header className="author-hero glass" style={{ '--c': color } as React.CSSProperties}>
          {avatar && (
            <span className="author-photo author-photo--lg">
              <img src={avatar} alt={name} width={112} height={112} />
              <i className="presence" aria-hidden="true" />
            </span>
          )}
          <div className="author-hero-id">
            <h1>{name}</h1>
            <p className="author-hero-role">
              {t.role} · {t.location}
            </p>
            <div className="author-hero-links">
              {linkedin && (
                <a href={linkedin} className="btn btn--glass btn--sm" target="_blank" rel="noopener noreferrer me">
                  LinkedIn <svg className="i"><use href="#i-arrow-up-right" /></svg>
                </a>
              )}
              <Link href={en ? '/en/studio' : '/agence'} className="link-arrow">
                {L.studio} <svg className="i"><use href="#i-arrow-right" /></svg>
              </Link>
            </div>
          </div>
        </header>

        <section className={`author-about${hasFacts ? '' : ' author-about--single'}`}>
          <div className="author-bio">
            <p className="author-headline">{t.headline}</p>
            {t.bio.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <div className="author-expertise">
              <span className="eyebrow">{L.expertise}</span>
              <ul className="author-chips">
                {t.expertise.map((x) => (
                  <li key={x} className="tag">{x}</li>
                ))}
              </ul>
            </div>
          </div>

          {hasFacts && (
          <aside className="author-facts">
            {t.career?.length ? (
              <div>
                <span className="eyebrow">{L.career}</span>
                <ul className="author-timeline">
                  {t.career.map((c) => (
                    <li key={c.title + c.place}>
                      <strong>{c.title}</strong>
                      <span>{c.place}</span>
                      <span className="author-dates">{c.dates}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {t.education?.length ? (
              <div>
                <span className="eyebrow">{L.education}</span>
                <ul className="author-timeline">
                  {t.education.map((c) => (
                    <li key={c.title}>
                      <strong>{c.title}</strong>
                      <span>{c.place}</span>
                      <span className="author-dates">{c.dates}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {t.languages?.length ? (
              <div>
                <span className="eyebrow">{L.languages}</span>
                <p className="author-languages">{t.languages.join(' · ')}</p>
              </div>
            ) : null}
          </aside>
          )}
        </section>
      </div>

      {articles.length > 0 && (
        <div className="container blog-wrap">
          <h2 className="author-articles-title">
            {L.articles} {name.split(' ')[0]} <span>({articles.length})</span>
          </h2>
          <div className="articles-grid">
            {articles.map((art: any) => (
              <ArticleCard key={art.id} art={art} locale={r.locale} />
            ))}
          </div>
        </div>
      )}
    </>
  )
}
