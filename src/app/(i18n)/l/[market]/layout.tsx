import React from 'react'
import { notFound } from 'next/navigation'
import { SiteDocument } from '@/components/site/SiteDocument'
import { isMarket, markets } from '@/i18n/markets'

/**
 * Pages des marchés préfixés (/en/…). Les adresses publiques sont réécrites vers cette route
 * dans next.config.mjs : /en/pricing → /l/en/tarifs.
 */
export default async function MarketLayout({ children, params }: { children: React.ReactNode; params: Promise<{ market: string }> }) {
  const { market } = await params
  if (!isMarket(market)) notFound()
  return <SiteDocument lang={markets[market].lang}>{children}</SiteDocument>
}
