import { priceGrid, rates } from './prices.mjs'
import { markets, type Currency, type MarketId } from './markets'

/**
 * Adaptation automatique de la copy à un marché, à partir de la copy de sa langue :
 *   - prix convertis dans la devise du marché (grille prices.mjs) ;
 *   - « HT » / « excl. VAT » remplacé par la mention fiscale du marché ;
 *   - phrases sur le Crédit d'Impôt Innovation retirées là où il ne concerne personne ;
 *   - quelques mots propres au pays (courriel au Québec…).
 * Ce que ces règles ne savent pas faire s'écrit à la main dans src/content/copy/_markets/<marché>/<page>.json.
 */

const NB = ' '
const SP = '[ \\u00a0]'
const FR_NUM = `\\d{1,3}(?:${SP}\\d{3})*`
const CII = /Crédit d.Impôt Innovation|\bCII\b|Innovation Tax Credit/i
/** Pages où le CII est un fait légal qu'on garde partout. */
const KEEP_CII = new Set(['mentions-legales', 'politique-de-confidentialite'])

const grid = priceGrid as Record<number, Partial<Record<Currency, number>>>

function convert(eur: number, currency: Currency) {
  if (currency === 'EUR' || currency === 'CHF') return eur
  const fixed = grid[eur]?.[currency]
  if (fixed) return fixed
  const raw = eur * rates[currency]
  const step = raw >= 1000 ? 100 : 10
  return Math.round(raw / step) * step
}

const groupFr = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, NB)
const groupEn = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
const parseFr = (s: string) => Number(s.replace(/[  ]/g, ''))

const symbol: Record<Currency, { fr: string; en: string }> = {
  EUR: { fr: '€', en: '€' },
  CHF: { fr: 'CHF', en: 'CHF ' },
  CAD: { fr: '$', en: 'CA$' },
  USD: { fr: '$ US', en: '$' },
}

function localizePrices(s: string, market: MarketId) {
  const { lang, currency } = markets[market]
  if (currency === 'EUR') return s
  if (lang === 'fr') {
    // Premier nombre d'une fourchette (« 2 500 à 8 000 € ») : il n'a pas son propre symbole.
    s = s.replace(new RegExp(`(${FR_NUM})(?=${SP}(?:à|et)${SP}${FR_NUM}${SP}?€)`, 'g'), (n) => groupFr(convert(parseFr(n), currency)))
    return s.replace(new RegExp(`(${FR_NUM})${SP}?€`, 'g'), (_, n) => `${groupFr(convert(parseFr(n), currency))}${NB}${symbol[currency].fr}`)
  }
  return s.replace(/€(\d{1,3}(?:,\d{3})*)/g, (_, n) => `${symbol[currency].en}${groupEn(convert(Number(n.replace(/,/g, '')), currency))}`)
}

function localizeTax(s: string, market: MarketId) {
  const { lang, tax } = markets[market]
  const from = lang === 'fr' ? /\bHT\b/g : /\bexcl\. VAT\b/g
  if ((lang === 'fr' && tax === 'HT') || (lang === 'en' && tax === 'excl. VAT')) return s
  s = s.replace(from, tax)
  // Mention vide : on nettoie les espaces restants (« 1 700 $ / month », « to get started »).
  return s.replace(/[  ]{2,}/g, ' ').replace(/(^|>)[  ]+/g, '$1')
    // « <strong>$4,500 </strong> » : l'espace restante sort de la balise fermante.
    .replace(/[  ]+(<\/[a-z]+>)/g, '$1')
    .replace(/[  ]+([.,)])/g, '$1')
}

/** Retire les phrases qui parlent du CII, et le renvoi ** qui pointe vers elles. */
function dropCii(s: string) {
  if (!CII.test(s)) return s.replace(/<sup>\*\*<\/sup>/g, '')
  const parts = s.split(/(?<=[.!?])(\s+|<br>)/)
  const kept: string[] = []
  for (let i = 0; i < parts.length; i += 2) {
    if (!CII.test(parts[i])) kept.push(parts[i], parts[i + 1] ?? '')
  }
  return kept.join('').replace(/(\s|<br>)+$/, '').replace(/<sup>\*\*<\/sup>/g, '').trim()
}

const NO_ACCENTS: [RegExp, string][] = [
  [/Célestin/g, 'Celestin'],
  [/Lebéhot/g, 'Lebehot'],
]

const WORDS: Partial<Record<MarketId, [RegExp, string][]>> = {
  'fr-CA': [
    [/\be-mails\b/g, 'courriels'],
    [/\be-mail\b/g, 'courriel'],
    [/\bEmail\b/g, 'Courriel'],
  ],
  // En anglais, les noms s'écrivent sans accents (Celestin Lebehot).
  en: NO_ACCENTS,
  // Aux USA et au Canada anglophone, Célestin se fait appeler « Cel ». Le nom complet reste,
  // pour qu'on le retrouve sur Google et LinkedIn ; seul le prénom employé seul devient « Cel ».
  'en-US': [[/Célestin(?! Lebéhot)/g, 'Cel'], ...NO_ACCENTS],
  'en-CA': [[/Célestin(?! Lebéhot)/g, 'Cel'], ...NO_ACCENTS],
}

export function localizeText(s: string, market: MarketId, page: string) {
  const m = markets[market]
  if (!m.cii && !KEEP_CII.has(page)) s = dropCii(s)
  s = localizePrices(s, market)
  s = localizeTax(s, market)
  for (const [re, to] of WORDS[market] ?? []) s = s.replace(re, to)
  return s
}

/** true si le marché a besoin d'une adaptation (sinon la copy de la langue est servie telle quelle). */
export const needsLocalizing = (market: MarketId) => {
  const m = markets[market]
  const baseTax = m.lang === 'fr' ? 'HT' : 'excl. VAT'
  return m.currency !== 'EUR' || m.tax !== baseTax || !m.cii || Boolean(WORDS[market])
}
