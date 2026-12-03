import { countries as countryData, languages as languageData, markets as data } from './markets.mjs'

/** Les marchés eux-mêmes sont déclarés dans markets.mjs. */
export type Lang = 'fr' | 'en'
export type Currency = 'EUR' | 'CHF' | 'CAD' | 'USD'

export type MarketId = keyof typeof data
export type CountryId = keyof typeof countryData

export type Market = {
  lang: Lang
  country: CountryId
  prefix: string
  hreflang: string
  pair: MarketId
  currency: Currency
  tax: string
  cii: boolean
  place: string
  remote?: boolean
}

export const markets = data as Record<MarketId, Market>
export const countries = countryData as Record<CountryId, Record<Lang, MarketId>>
export const languages = languageData as Record<Lang, { label: string; name: string }>

export const defaultMarket: MarketId = 'fr-FR'
/** Marché servi aux visiteurs qu'aucun autre ne concerne (balise x-default). */
export const internationalMarket: MarketId = 'en'

export const isMarket = (id: string): id is MarketId => id in markets

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.merveilleux.design').replace(/\/$/, '')
