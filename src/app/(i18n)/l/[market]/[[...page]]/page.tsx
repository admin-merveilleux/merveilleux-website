import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContentPage, contentMetadata } from '@/components/site/ContentPage'
import { hasPage } from '@/i18n/copy'
import { isMarket, type MarketId } from '@/i18n/markets'

type Params = Promise<{ market: string; page?: string[] }>

async function resolve(params: Params): Promise<{ market: MarketId; id: string }> {
  const { market, page } = await params
  const id = page?.length ? page.join('/') : 'home'
  // Une page n'est publiée sur un marché que si sa copy existe dans la langue de ce marché.
  if (!isMarket(market) || market === 'fr-FR' || !hasPage(id, market)) notFound()
  return { market, id }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { market, id } = await resolve(params)
  return contentMetadata(id, market)
}

export default async function MarketPage({ params }: { params: Params }) {
  const { market, id } = await resolve(params)
  return <ContentPage slug={id} market={market} />
}
