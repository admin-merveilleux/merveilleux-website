import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { pathFor, routes } from './routes.mjs'
import { flags } from './flags'
import { localizeText, needsLocalizing } from './localize'
import {
  countries,
  internationalMarket,
  languages,
  markets,
  SITE_URL,
  type CountryId,
  type Lang,
  type MarketId,
} from './markets'

/**
 * Assemblage des pages : gabarit (structure) + copy (texte) d'un marché.
 *
 *   src/content/templates/<page>.html               structure, avec des {{clés}} à la place du texte
 *   src/content/copy/<lang>/<page>.json              texte de la langue
 *   src/content/copy/_remote/<lang>/<page>.json      textes des marchés lointains (remote), facultatif
 *   src/content/copy/_markets/<marché>/<page>.json   textes propres à un pays, facultatif
 *
 * Entre les deux, src/i18n/localize.ts adapte automatiquement prix, devise, TVA et CII au marché.
 * Les liens internes s'écrivent toujours avec l'adresse française (/tarifs) dans la copy et les gabarits :
 * ils sont convertis automatiquement vers l'adresse du marché (/en/pricing).
 */
const ROOT = process.cwd()
const TEMPLATES = path.join(ROOT, 'src/content/templates')
const COPY = path.join(ROOT, 'src/content/copy')

export type PageId = keyof typeof routes
type Copy = Record<string, unknown>

const readJson = (file: string): Copy | undefined =>
  existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Copy) : undefined

/**
 * Pages d'une même famille (ex. rdv-celestin, rdv-jessy) : un seul gabarit (templates/rdv.html)
 * et une copy commune (copy/<lang>/rdv.json), complétée par la copy propre à chaque page.
 */
const familyOf = (id: string) => (id.startsWith('rdv-') ? 'rdv' : undefined)

/** Copy d'un dossier : celle de la famille, puis celle de la page elle-même. */
function readCopy(dir: string, id: string): Copy | undefined {
  const family = familyOf(id)
  const shared = family ? readJson(path.join(COPY, dir, `${family}.json`)) : undefined
  const own = readJson(path.join(COPY, dir, `${id}.json`))
  return shared || own ? { ...shared, ...own } : undefined
}

/** Une page existe sur un marché si sa copy existe dans la langue de ce marché. */
export const hasPage = (id: string, market: MarketId) =>
  id in routes && existsSync(path.join(COPY, markets[market].lang, `${id}.json`))

const plain = (s: string) => s.replace(/<[^>]+>/g, '').replace(/ /g, ' ').trim()

/** Applique l'adaptation du marché à toutes les chaînes, y compris dans les données structurées (JSON-LD). */
function localizeDeep(v: unknown, market: MarketId, page: string, swaps: Map<string, string>): unknown {
  if (typeof v === 'string') return swaps.get(plain(v)) ?? localizeText(v, market, page)
  if (Array.isArray(v)) return v.map((x) => localizeDeep(x, market, page, swaps))
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [k, k.startsWith('@') || k === 'url' || k === 'sameAs' ? x : localizeDeep(x, market, page, swaps)]),
    )
  }
  return v
}

export function loadCopy(id: string, market: MarketId): Copy {
  const { lang } = markets[market]
  const fr = readCopy('fr', id) ?? {}
  const own = lang === 'fr' ? fr : (readCopy(lang, id) ?? {})
  const local = readCopy(path.join('_markets', market), id) ?? {}
  if (lang !== 'fr' && process.env.NODE_ENV !== 'production') {
    const missing = Object.keys(fr).filter((k) => !(k in own))
    if (missing.length) console.warn(`[copy] ${lang}/${id}.json : ${missing.length} texte(s) manquant(s), repli sur le français :`, missing.slice(0, 5))
  }
  const orig = { ...fr, ...own }
  const remote = markets[market].remote ? (readCopy(path.join('_remote', lang), id) ?? {}) : {}
  if (!needsLocalizing(market) && !Object.keys(local).length && !Object.keys(remote).length) return orig
  const base = { ...orig, ...remote }
  // Les textes réécrits (marchés lointains, marché) remplacent aussi leur double dans le JSON-LD (questions de FAQ).
  const swaps = new Map<string, string>()
  for (const [k, v] of Object.entries(remote)) {
    if (typeof v === 'string' && typeof orig[k] === 'string') swaps.set(plain(orig[k] as string), plain(localizeText(v, market, id)))
  }
  for (const [k, v] of Object.entries(local)) {
    if (typeof v === 'string' && typeof orig[k] === 'string') swaps.set(plain(orig[k] as string), plain(v))
  }
  const out: Copy = {}
  for (const [k, v] of Object.entries(base)) out[k] = k in local ? local[k] : localizeDeep(v, market, id, swaps)
  return out
}

export const pageUrl = (id: string, market: MarketId) => pathFor(id, markets[market].prefix, markets[market].lang) ?? '/'

/** La même page sur un autre marché, ou l'accueil de ce marché si la page n'y existe pas. */
const sameOrHome = (id: string, market: MarketId) => (hasPage(id, market) ? pageUrl(id, market) : pageUrl('home', market))

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// Adresse française → identifiant de page, pour convertir les liens internes.
const byFrPath = new Map(Object.entries(routes).map(([id, r]) => [r.fr, id]))

function localizeLinks(html: string, market: MarketId) {
  if (market === 'fr-FR') return html
  return html.replace(/href="(\/[^"#?]*)([#?][^"]*)?"/g, (all, p: string, rest = '') => {
    const id = byFrPath.get(p.length > 1 ? p.replace(/\/$/, '') : p)
    return id && hasPage(id, market) ? `href="${pageUrl(id, market)}${rest}"` : all
  })
}

/** Sélecteur de langue (haut de page) : la langue actuelle et l'autre langue du même pays. */
function languageItems(page: string, market: MarketId) {
  const other = markets[market].pair
  const order = (markets[market].lang === 'fr' ? [market, other] : [other, market]) as MarketId[]
  return order
    .map((m) => {
      const { lang, hreflang } = markets[m]
      const current = m === market ? ' aria-current="true"' : ''
      return `<li><a href="${sameOrHome(page, m)}" hreflang="${hreflang}" lang="${lang}" data-market="${m}"${current}><span>${languages[lang].label}</span>${languages[lang].name}</a></li>`
    })
    .join('')
}

/** Sélecteur de pays (footer) : chaque pays mène à la même page, dans la langue du visiteur si possible. */
function countryItems(page: string, market: MarketId, copy: Copy) {
  const { lang, country } = markets[market]
  return (Object.keys(countries) as CountryId[])
    .map((c) => {
      const target = countries[c][lang as Lang]
      const current = c === country ? ' aria-current="true"' : ''
      return `<li><a href="${sameOrHome(page, target)}" hreflang="${markets[target].hreflang}" data-market="${target}"${current}>${flags[c]}<span>${copy[`country.${c}`] ?? c}</span></a></li>`
    })
    .join('')
}

/**
 * Bandeau « Vous êtes en Belgique ? » : pour chaque marché, le lien vers cette page et le texte
 * dans la langue du marché proposé. Le choix du marché à proposer se fait dans le navigateur (nav.js).
 */
function geoData(page: string) {
  const data: Record<string, { href: string; lang: string; text: string; cta: string; stay: string }> = {}
  for (const m of Object.keys(markets) as MarketId[]) {
    const nav = loadCopy('_nav', m)
    const fill = (k: string) => String(nav[k] ?? '').replace('{place}', markets[m].place)
    data[m] = { href: sameOrHome(page, m), lang: markets[m].lang, text: fill('geo.text'), cta: fill('geo.cta'), stay: fill('geo.stay') }
  }
  return escapeAttr(JSON.stringify(data))
}

/** Gabarit + copy → HTML final pour un marché. `page` sert aux sélecteurs de langue et de pays. */
export function renderTemplate(name: string, market: MarketId, page: string = name) {
  const copy = loadCopy(name, market)
  const vars: Record<string, () => string> = {
    '$lang.current': () => languages[markets[market].lang].label,
    '$lang.items': () => languageItems(page, market),
    '$country.current': () => String(copy[`country.${markets[market].country}`] ?? ''),
    '$country.flag': () => flags[markets[market].country],
    '$country.items': () => countryItems(page, market, copy),
    '$geo.data': () => geoData(page),
    '$market': () => market,
    // Bandeau Crédit d'Impôt Innovation (templates/_cii.html) : seulement en France, en français.
    '$cii': () => (markets[market].cii && markets[market].lang === 'fr' ? renderTemplate('_cii', market, page) : ''),
  }
  const html = readFileSync(path.join(TEMPLATES, `${familyOf(name) ?? name}.html`), 'utf8').replace(/\{\{([^}$]+)\}\}/g, (_, key: string) => {
    const value = copy[key]
    if (typeof value !== 'string') {
      if (process.env.NODE_ENV !== 'production') console.warn(`[copy] clé absente : ${name} → ${key}`)
      return ''
    }
    return key.includes('@') ? escapeAttr(value) : value
  })
  // Les variables ($lang.items…) sont posées après la conversion des liens : elles pointent déjà vers le bon marché.
  return localizeLinks(html, market).replace(/\{\{(\$[^}]+)\}\}/g, (_, key: string) => vars[key]?.() ?? '')
}

export function jsonLd(id: string, market: MarketId): unknown[] {
  const v = loadCopy(id, market)['meta.jsonLd']
  return Array.isArray(v) ? v : []
}

export function pageMetadata(id: string, market: MarketId): Metadata {
  const copy = loadCopy(id, market)
  const languages: Record<string, string> = {}
  for (const m of Object.keys(markets) as MarketId[]) {
    if (hasPage(id, m)) languages[markets[m].hreflang] = SITE_URL + pageUrl(id, m)
  }
  // Francophones hors des pays listés → France ; tous les autres → l'international en anglais.
  if (hasPage(id, 'fr-FR')) languages.fr = SITE_URL + pageUrl(id, 'fr-FR')
  languages['x-default'] = SITE_URL + pageUrl(id, hasPage(id, internationalMarket) ? internationalMarket : 'fr-FR')
  const title = copy['meta.title'] as string
  const description = copy['meta.description'] as string
  const url = SITE_URL + pageUrl(id, market)
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    ...shareMetadata({ title, description, url, market, image: ogImageUrl(market, copy['og.title'] ? id : undefined) }),
    // Pages à partager par lien (ex. /rdv) : hors des moteurs de recherche.
    ...(copy['meta.noindex'] === true ? { robots: { index: false, follow: false } } : {}),
  }
}

/** Image de partage générée par /og (A sans page, C pour une page qui a ses textes « og.* »). */
export const ogImageUrl = (market: MarketId, id?: string) => `${SITE_URL}/og/${market}${id ? '/' + id : ''}`

/** Balises Open Graph et Twitter communes (aperçu des liens sur LinkedIn, Slack, WhatsApp…). */
export function shareMetadata(o: { title: string; description: string; url: string; market: MarketId; image: string; type?: 'website' | 'article' }): Metadata {
  const image = { url: o.image, width: 1200, height: 630, alt: o.title }
  return {
    openGraph: {
      type: o.type ?? 'website',
      siteName: 'merveilleUX',
      locale: ({ en: 'en_GB', fr: 'fr_FR' } as Record<string, string>)[markets[o.market].hreflang] ?? markets[o.market].hreflang.replace('-', '_'),
      url: o.url,
      title: o.title,
      description: o.description,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title: o.title, description: o.description, images: [o.image] },
  }
}

/** Icônes SVG partagées (définies dans le gabarit de navigation), pour les pages sans en-tête. */
export function renderSprite(): string {
  const nav = readFileSync(path.join(TEMPLATES, '_nav.html'), 'utf8')
  return nav.match(/<svg[^>]*aria-hidden="true">[\s\S]*?<\/svg>/)?.[0] ?? ''
}
