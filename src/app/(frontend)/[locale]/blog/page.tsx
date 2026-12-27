import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@payload-config'
import type { Metadata } from 'next'
import { SITE_URL } from '@/i18n/markets'
import { ogImageUrl, shareMetadata } from '@/i18n/copy'
import { ArticleCard } from '@/components/site/ArticleCard'

// Cache 1 h : les hooks des collections (src/hooks/revalidateBlog.ts) rafraîchissent la page dès qu'on publie.
export const revalidate = 3600

// Rien à la construction (la base n'y est pas joignable) : page créée à la première visite, puis mise en cache.
export function generateStaticParams() {
  return []
}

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
    depth: 1,
    limit: 100,
    sort: '-publishDate',
    // Les cartes n'affichent que ces champs : on ne lit pas le corps des articles.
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
        {articles.map((art) => (
          <ArticleCard key={art.id} art={art} locale={currentLocale} />
        ))}
      </div>
    </div>
    </>
  )
}
