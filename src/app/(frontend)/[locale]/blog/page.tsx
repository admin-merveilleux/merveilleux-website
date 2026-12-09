import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import { getMediaUrl } from '@/utilities/getMediaUrl'
import type { Metadata } from 'next'
import { SITE_URL } from '@/i18n/markets'
import { ogImageUrl, shareMetadata } from '@/i18n/copy'

export const revalidate = 60 // Revalidate every minute

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const en = locale === 'en'
  const title = en ? 'Blog: SaaS product and UX insights | merveilleUX' : 'Blog : produit SaaS, UX et design | merveilleUX'
  const description = en
    ? 'Practical guides and UX strategies to grow adoption and scale your SaaS product.'
    : 'Guides pratiques et stratégies UX pour faire adopter, retenir et grandir votre produit SaaS.'
  const url = `${SITE_URL}/${en ? 'en' : 'fr'}/blog`
  const market = en ? 'en' : 'fr-FR'
  return {
    title,
    description,
    alternates: { canonical: url, languages: { fr: `${SITE_URL}/fr/blog`, en: `${SITE_URL}/en/blog`, 'x-default': `${SITE_URL}/en/blog` } },
    ...shareMetadata({ title, description, url, market, image: ogImageUrl(market, 'blog') }),
  }
}

export default async function BlogListingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const currentLocale = (locale === 'en' ? 'en' : 'fr') as 'fr' | 'en'

  const payload = await getPayload({ config })

  const { docs: articles } = await payload.find({
    collection: 'articles',
    locale: currentLocale,
    depth: 2,
    limit: 100,
    sort: '-publishDate',
  })

  return (
    <>
    <div className="pg">
      <div className="breadcrumb container" role="navigation" aria-label={currentLocale === 'en' ? 'Breadcrumb' : "Fil d'Ariane"}>
        <Link href="/">{currentLocale === 'en' ? 'Home' : 'Accueil'}</Link> / <span>Blog</span>
      </div>
      <section className="hero-section hero-centered">
        <div className="container">
          <div className="hero-top">
            <span className="eyebrow">{currentLocale === 'en' ? 'SaaS Product & UX Insights' : 'Ressources & Stratégie Produit SaaS'}</span>
            <h1>
              {currentLocale === 'en' ? <>The merveilleUX <span className="serif">blog</span></> : <>Le blog <span className="serif">merveilleUX</span></>}
            </h1>
            <p className="hero-subtitle">
              {currentLocale === 'en'
                ? 'Actionable guides, design methodologies, and UX strategies to grow retention and scale your SaaS platform.'
                : 'Guides pratiques, méthodologies design et stratégies UX pour booster l’adoption, réduire le churn et faire scaler votre produit SaaS.'}
            </p>
          </div>
        </div>
      </section>
    </div>

    <div className="container blog-wrap">
      <div className="articles-grid">
        {articles.map((art) => {
          const mainImg = typeof art.mainImage === 'object' && art.mainImage ? art.mainImage : null
          const imgUrl = getMediaUrl(mainImg?.url)
          const imgAlt = mainImg?.alt || art.title
          const category = Array.isArray(art.categories) && art.categories[0] && typeof art.categories[0] === 'object'
            ? art.categories[0].name
            : 'UX Design'
          const author = typeof art.author === 'object' && art.author ? art.author.name : 'merveilleUX'

          const dateStr = art.publishDate
            ? new Date(art.publishDate).toLocaleDateString(currentLocale === 'en' ? 'en-US' : 'fr-FR', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })
            : null

          return (
            <Link
              key={art.id}
              href={`/${currentLocale}/blog/article/${art.slug}`}
              className="article-card glass"
            >
              <div className="card-img-wrapper">
                <img
                  src={imgUrl}
                  alt={imgAlt}
                  className="card-img"
                  loading="lazy"
                />
              </div>

              <div className="card-content">
                <div className="card-meta">
                  <span className="card-category">{category}</span>
                  {dateStr && <span>{dateStr}</span>}
                </div>

                <h2 className="card-title">{art.title}</h2>

                {art.intro && (
                  <p className="card-intro">{art.intro}</p>
                )}

                <div className="card-footer">
                  <span>{currentLocale === 'en' ? 'By' : 'Par'} {author}</span>
                  {art.readingTime && <span className="card-time"><svg className="i"><use href="#i-clock" /></svg>{art.readingTime} min</span>}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
    </>
  )
}
