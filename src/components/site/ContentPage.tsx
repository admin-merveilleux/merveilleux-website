import { readFileSync } from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import Script from 'next/script'
import { SiteFooter, SiteNav } from './SiteChrome'

/**
 * Pages de contenu du site (offres, réalisations, tarifs, studio…).
 * Le texte de chaque page vit dans src/content/pages/<route>.html,
 * ses métadonnées (title, description, canonical, JSON-LD) dans meta.json.
 */
const dir = path.join(process.cwd(), 'src/content/pages')

type PageMeta = { title: string; description: string; canonical: string; jsonLd: unknown[] }

const readMeta = (slug: string): PageMeta =>
  (JSON.parse(readFileSync(path.join(dir, 'meta.json'), 'utf8')) as Record<string, PageMeta>)[slug]

export function contentMetadata(slug: string): Metadata {
  const m = readMeta(slug)
  return {
    title: m.title,
    description: m.description,
    alternates: m.canonical ? { canonical: m.canonical } : undefined,
  }
}

export function ContentPage({ slug }: { slug: string }) {
  const html = readFileSync(path.join(dir, `${slug}.html`), 'utf8')
  const { jsonLd } = readMeta(slug)
  return (
    <>
      <SiteNav />
      <main className="pg" data-page={slug} dangerouslySetInnerHTML={{ __html: html }} />
      {jsonLd.map((data, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
      ))}
      <SiteFooter />
      <Script src="/home/js/pages.js" strategy="afterInteractive" />
    </>
  )
}
