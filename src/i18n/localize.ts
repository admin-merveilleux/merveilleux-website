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

/** Montant tapé à la va-vite dans le tableur de la maquette (« 1200€ ») : converti, et gardé aussi négligé. */
const sloppy: Record<Currency, { fr: (n: number) => string; en: (n: number) => string }> = {
  EUR: { fr: (n) => `${n}€`, en: (n) => `${n}€` },
  CHF: { fr: (n) => `${n} CHF`, en: (n) => `${n} CHF` },
  CAD: { fr: (n) => `${n}$`, en: (n) => `$${n}` },
  USD: { fr: (n) => `${n}$`, en: (n) => `$${n}` },
}

function localizePrices(s: string, market: MarketId) {
  const { lang, currency } = markets[market]
  if (currency === 'EUR') return s
  // « 990&nbsp;€ » : l'espace insécable écrite en HTML compte comme une espace.
  s = s.replace(/(\d)&nbsp;(?=[\d€])/g, `$1${NB}`)
  s = s.replace(/(?<![\d  ,.])(\d{4,})€/g, (_, n) => sloppy[currency][lang as 'fr' | 'en'](convert(Number(n), currency)))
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
  return s.replace(/\s*\(\s*\)/g, '')
    .replace(/[  ]{2,}/g, ' ').replace(/(^|>)[  ]+/g, '$1')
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

/**
 * Québec : anglicismes remplacés par les termes recommandés par l'OQLF (vitrinelinguistique.oqlf.gouv.qc.ca).
 * Les règles précises (élisions, genre, pluriel) passent avant les règles générales.
 * (?<![\/\w-]) et (?![\w-]) protègent les adresses (/fr/blog, /outils/e-book-gestion…) qui ne changent pas.
 * Gardés volontairement : CRM, UX, design, designer, marketing, sprint (admis ou termes du métier).
 */
const QUEBEC: [RegExp, string][] = [
  // Blogue
  [/(?<![\/\w-])Blog\b/g, 'Blogue'],
  // Courriel
  [/(?<![\/\w-])d’e-mails(?![\w-])/g, 'de courriels'],
  [/(?<![\/\w-])d’e-mail(?![\w-])/g, 'de courriel'],
  [/(?<![\/\w-])E-mails(?![\w-])/g, 'Courriels'],
  [/(?<![\/\w-])E-mail(?![\w-])/g, 'Courriel'],
  [/(?<![\/\w-])e-mails(?![\w-])/g, 'courriels'],
  [/(?<![\/\w-])e-mail(?![\w-])/g, 'courriel'],
  [/\bEmail\b/g, 'Courriel'],
  [/\bboîte mail\b/g, 'boîte de réception'],
  [/\bpar mail\b/g, 'par courriel'],
  [/\bmail de\b/g, 'courriel de'],
  // Livre numérique
  [/(?<![\/\w-])de l’e-book(?![\w-])/g, 'du livre numérique'],
  [/(?<![\/\w-])à l’e-book(?![\w-])/g, 'au livre numérique'],
  [/(?<![\/\w-])([lL])’e-book(?![\w-])/g, '$1e livre numérique'],
  [/(?<![\/\w-])d’e-book(?![\w-])/g, 'de livre numérique'],
  [/(?<![\/\w-])E-book(?![\w-])/g, 'Livre numérique'],
  [/(?<![\/\w-])e-book(?![\w-])/g, 'livre numérique'],
  // Témoins (de connexion)
  [/\bcookie de suivi\b/g, 'témoin de pistage'],
  [/\bCookies\b/g, 'Témoins'],
  [/\bcookies\b/g, 'témoins'],
  [/\bcookie\b/g, 'témoin'],
  // Système de design
  [/\b([Dd]es) Design [Ss]ystems?\b/g, '$1 systèmes de design'],
  [/\bAgence Design System\b/g, 'Agence de systèmes de design'],
  [/(^|>|·\s|«\s)Design [Ss]ystem\b/g, '$1Système de design'],
  [/\bDesign [Ss]ystem\b/g, 'système de design'],
  // Intégration des utilisateurs
  [/\bun onboarding raté/g, 'une intégration ratée'],
  [/\bOnboarding SaaS\b/g, 'Intégration des utilisateurs SaaS'],
  [/([lL])’onboarding\b/g, '$1’intégration des utilisateurs'],
  // Image de marque
  [/\ble branding\b/g, 'l’image de marque'],
  [/\bBranding\b/g, 'Image de marque'],
  [/\bbranding\b/g, 'image de marque'],
  // Autres
  [/\broadmap\b/g, 'feuille de route'],
  [/ \(NDA\)/g, ''],
  [/\bfreelance\b/g, 'pigiste'],
  [/\bprocess\b/g, 'processus'],
  [/\bCEO\b/g, 'PDG'],
  [/\bHead of Marketing & Product\b/g, 'Responsable du marketing et du produit'],
  [/\bbenchmark\b/g, 'étalonnage'],
  [/\bback-office\b/g, 'arrière-guichet'],
  [/\bbugs\b/g, 'bogues'],
  [/\bbug\b/g, 'bogue'],
  [/\bPlanning envoyé/g, 'Horaire envoyé'],
  [/ \(user flows\)/g, ''],
  [/^UX design$/g, 'Conception de l’expérience utilisateur'],
  [/^UI design$/g, 'Design d’interface utilisateur'],
]

/**
 * Logiciel-service (pluriel : logiciels-services). Après un nom (« Audit UX SaaS »), il devient complément : « de logiciel-service ».
 * Pas dans les titres et descriptions des pages (SEO_KEYS) : on y garde « SaaS », le mot que les prospects tapent dans Google.
 */
const QUEBEC_SAAS: [RegExp, string][] = [
  [/\b(d’autres|les|des|Logiciels et) SaaS\b/g, '$1 logiciels-services'],
  [/\bproduit SaaS\b/g, 'logiciel-service'],
  [/^SaaS conformité$/g, 'Logiciel-service de conformité'],
  [/\b(un|Un|le|Le|ce|votre|Votre|leur|nouveau|Nouveau|d’un|d'un|de|du) SaaS\b/g, '$1 logiciel-service'],
  [/(^|>|·\s)SaaS\b/g, '$1Logiciel-service'],
  [/(?<=[\wÀ-ÿ’]) SaaS\b/g, ' de logiciel-service'],
  [/\bSaaS\b/g, 'logiciel-service'],
]
const SEO_KEEP = new Set(QUEBEC_SAAS)
const SEO_KEYS = new Set(['meta.title', 'meta.description'])

/** États-Unis : orthographe américaine (la copy anglaise est écrite à la britannique). */
const US_SPELLING: [RegExp, string][] = [
  [/\b([Cc])olour/g, '$1olor'],
  [/\b([Ff])avour/g, '$1avor'],
  [/\b([Oo])rganis(?=e|ing|ation)/g, '$1rganiz'],
  [/\b([Rr])ecognis(?=e|ing)/g, '$1ecogniz'],
]

const WORDS: Partial<Record<MarketId, [RegExp, string][]>> = {
  'fr-CA': [...QUEBEC, ...QUEBEC_SAAS],
  // En anglais, les noms s'écrivent sans accents (Celestin Lebehot).
  en: NO_ACCENTS,
  'en-CH': NO_ACCENTS,
  // Aux USA et au Canada anglophone, Célestin se fait appeler « Cel ». Le nom complet reste,
  // pour qu'on le retrouve sur Google et LinkedIn ; seul le prénom employé seul devient « Cel ».
  'en-US': [[/Célestin(?! Lebéhot)/g, 'Cel'], ...NO_ACCENTS, ...US_SPELLING],
  'en-CA': [[/Célestin(?! Lebéhot)/g, 'Cel'], ...NO_ACCENTS],
}

/**
 * Entreprises fictives des maquettes (tableur et produit de l'accueil, pages Remplacer Excel et Logiciel métier) :
 * noms de famille courants et forme juridique du pays, pour que le visiteur s'y reconnaisse.
 * On ne touche qu'à ces noms-là, toujours suivis de leur forme ou de leur métier (ou seuls dans une cellule),
 * jamais aux vraies sociétés citées (Merveilleux Design SAS, OVH SAS… dans les pages légales).
 * France : Dupont SARL, Martin & Fils, Leroy BTP, Garnier, Bernard Co, Petit SAS.
 */
type Company = { names: [dupont: string, martin: string, leroy: string, garnier: string, bernard: string, petit: string]; forms: [dupont: string, petit: string] }
const COMPANIES: Partial<Record<MarketId, Company>> = {
  'fr-BE': { names: ['Lambert', 'Dubois', 'Peeters', 'Janssens', 'Maes', 'Simon'], forms: ['SRL', 'SA'] },
  'fr-CH': { names: ['Favre', 'Rochat', 'Perret', 'Pittet', 'Bovet', 'Rey'], forms: ['Sàrl', 'SA'] },
  'fr-CA': { names: ['Tremblay', 'Gagnon', 'Bouchard', 'Côté', 'Gauthier', 'Roy'], forms: ['inc.', 'ltée'] },
  en: { names: ['Smith', 'Taylor', 'Walker', 'Wright', 'Evans', 'Clarke'], forms: ['Ltd', 'Ltd'] },
  'en-CH': { names: ['Keller', 'Meier', 'Weber', 'Huber', 'Frei', 'Graf'], forms: ['GmbH', 'AG'] },
  'en-US': { names: ['Miller', 'Johnson', 'Carter', 'Hayes', 'Brooks', 'Parker'], forms: ['LLC', 'Inc.'] },
  'en-CA': { names: ['Thompson', 'MacDonald', 'Campbell', 'Wilson', 'Stewart', 'Robinson'], forms: ['Inc.', 'Ltd.'] },
}
/** « BTP » ne se dit qu'en France. */
const FR_ABROAD = new Set<MarketId>(['fr-BE', 'fr-CH', 'fr-CA'])

function companyRules(market: MarketId): [RegExp, string][] {
  const c = COMPANIES[market]
  if (!c) return []
  const [dupont, martin, leroy, garnier, bernard, petit] = c.names
  const [a, b] = c.forms
  return [
    [/\bDupont (SARL|Ltd)(?![\w.])/g, `${dupont} ${a}`],
    [/\bdupont sarl\b/g, `${dupont.toLowerCase()} ${a.toLowerCase()}`],
    [/\bPetit SAS\b/g, `${petit} ${b}`],
    [/\bMartin & (Fils|Sons)\b/g, `${martin} & $1`],
    [/\bLeroy BTP\b/g, `${leroy} ${FR_ABROAD.has(market) ? 'Construction' : 'BTP'}`],
    [/\bLeroy (Bâtiment|Build)\b/g, `${leroy} $1`],
    [/^Garnier$/g, garnier],
    [/\bBernard Co\b/g, `${bernard} Co`],
  ]
}

/**
 * Prénoms des maquettes (tableur de l'accueil, écran d'accueil de la page Onboarding, citation de Remplacer Excel),
 * remplacés par des prénoms courants du pays, de même genre. France : Paul, Julie, Sophie.
 */
const FIRST_NAMES: Partial<Record<MarketId, [string, string, string]>> = {
  'fr-BE': ['Thibaut', 'Aurélie', 'Nathalie'],
  'fr-CH': ['Yannick', 'Mélanie', 'Sandrine'],
  'fr-CA': ['Marc-André', 'Geneviève', 'Josée'],
  en: ['James', 'Emma', 'Sarah'],
  'en-CH': ['Lukas', 'Laura', 'Sandra'],
  'en-US': ['Mike', 'Jessica', 'Ashley'],
  'en-CA': ['Ryan', 'Megan', 'Lauren'],
}

function nameRules(market: MarketId): [RegExp, string][] {
  const names = FIRST_NAMES[market]
  if (!names) return []
  const [paul, julie, sophie] = names
  return [
    [/\b(mail de|courriel de|demander à|see|ask) Paul\b/g, `$1 ${paul}`],
    [/\bPaul’s\b/g, `${paul}’s`],
    [/\b(Bienvenue|Welcome), Julie\b/g, `$1, ${julie}`],
    [/\b(demander à|ask) Sophie\b/g, `$1 ${sophie}`],
  ]
}

/** `key` : clé du texte dans la copy (ex. meta.title), pour les règles qui épargnent titres et descriptions. */
export function localizeText(s: string, market: MarketId, page: string, key?: string) {
  const m = markets[market]
  if (!m.cii && !KEEP_CII.has(page)) s = dropCii(s)
  s = localizePrices(s, market)
  s = localizeTax(s, market)
  const seo = key !== undefined && SEO_KEYS.has(key)
  for (const rule of WORDS[market] ?? []) if (!(seo && SEO_KEEP.has(rule))) s = s.replace(rule[0], rule[1])
  for (const [re, to] of [...companyRules(market), ...nameRules(market)]) s = s.replace(re, to)
  return s
}

/** true si le marché a besoin d'une adaptation (sinon la copy de la langue est servie telle quelle). */
export const needsLocalizing = (market: MarketId) => {
  const m = markets[market]
  const baseTax = m.lang === 'fr' ? 'HT' : 'excl. VAT'
  return m.currency !== 'EUR' || m.tax !== baseTax || !m.cii || Boolean(WORDS[market])
}
