import { ImageResponse } from 'next/og'
import { CardA, CardC, ogFonts } from '@/og/render'
import { isMarket, markets, type MarketId } from '@/i18n/markets'
import { hasPage, loadCopy } from '@/i18n/copy'

/**
 * Image de partage d'une page : /og/<marché>/<page>, ex. /og/fr-FR/ameliorer-un-produit/audit-ux.
 * Sans page, ou pour une page sans textes « og.* » : l'image A (accroche de l'accueil).
 */
export const runtime = 'nodejs'

const plain = (s: unknown) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim()
const BLOG = {
  fr: { chip: 'Blog', title: 'Le blog', title2: 'merveilleUX.', foot: 'Produit, UX et design' },
  en: { chip: 'Blog', title: 'The merveilleUX', title2: 'blog.', foot: 'Product, UX and design' },
}

function imageA(market: MarketId) {
  const home = loadCopy('home', market)
  const [l1 = '', l2 = ''] = String(home['s1.h1'] ?? '').split(/<br\s*\/?>/)
  const m = l2.match(/<span class="serif">(.*?)<\/span>(.*)/)
  return <CardA line1={plain(l1)} serif={plain(m?.[1] ?? l2)} rest={m ? ' ' + plain(m[2]).trimStart() : ''} tagline={plain(home['s1.span'])} />
}

export async function GET(_req: Request, { params }: { params: Promise<{ market: string; page?: string[] }> }) {
  const { market: raw, page } = await params
  const market = (isMarket(raw) ? raw : 'fr-FR') as MarketId
  const id = (page ?? []).join('/')
  const lang = markets[market].lang as 'fr' | 'en'

  let el = imageA(market)
  if (id === 'blog') el = <CardC {...BLOG[lang]} />
  else if (id && hasPage(id, market)) {
    const c = loadCopy(id, market)
    if (c['og.title']) el = <CardC chip={plain(c['og.chip'])} title={plain(c['og.title'])} title2={plain(c['og.title_2'])} foot={plain(c['og.foot'])} />
  }
  return new ImageResponse(el, {
    width: 1200,
    height: 630,
    fonts: ogFonts,
    headers: { 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' },
  })
}
