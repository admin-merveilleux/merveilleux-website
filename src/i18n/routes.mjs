/**
 * Chemin de chaque page, par langue (sans le préfixe du marché).
 * La clé est l'identifiant de page : il correspond au gabarit src/content/templates/<id>.html
 * et aux fichiers de copy src/content/copy/<lang>/<id>.json.
 *
 * Fichier .mjs pour être lu aussi par next.config.mjs (réécritures des URL anglaises).
 */
export const routes = {
  home: { fr: '/', en: '/' },
  agence: { fr: '/agence', en: '/studio' },
  'agence-lyon': { fr: '/agence-lyon', en: '/lyon' },
  'agence-paris': { fr: '/agence-paris', en: '/paris' },
  'ameliorer-un-produit': { fr: '/ameliorer-un-produit', en: '/improve-a-product' },
  'ameliorer-un-produit/audit-ux': { fr: '/ameliorer-un-produit/audit-ux', en: '/improve-a-product/ux-audit' },
  'ameliorer-un-produit/demo-commerciale': { fr: '/ameliorer-un-produit/demo-commerciale', en: '/improve-a-product/sales-demo' },
  'ameliorer-un-produit/design-system': { fr: '/ameliorer-un-produit/design-system', en: '/improve-a-product/design-system' },
  'ameliorer-un-produit/onboarding': { fr: '/ameliorer-un-produit/onboarding', en: '/improve-a-product/onboarding' },
  'ameliorer-un-produit/refonte-ux': { fr: '/ameliorer-un-produit/refonte-ux', en: '/improve-a-product/ux-redesign' },
  contact: { fr: '/contact', en: '/contact' },
  'creer-un-logiciel': { fr: '/creer-un-logiciel', en: '/build-software' },
  'creer-un-logiciel/logiciel-metier': { fr: '/creer-un-logiciel/logiciel-metier', en: '/build-software/business-software' },
  'creer-un-logiciel/maintenance': { fr: '/creer-un-logiciel/maintenance', en: '/build-software/maintenance' },
  'creer-un-logiciel/remplacer-excel': { fr: '/creer-un-logiciel/remplacer-excel', en: '/build-software/replace-excel' },
  'creer-un-logiciel/vendre-en-ligne': { fr: '/creer-un-logiciel/vendre-en-ligne', en: '/build-software/sell-online' },
  faq: { fr: '/faq', en: '/faq' },
  'mentions-legales': { fr: '/mentions-legales', en: '/legal-notice' },
  'outils/e-book-gestion-couleurs-saas': { fr: '/outils/e-book-gestion-couleurs-saas', en: '/resources/saas-color-ebook' },
  'politique-de-confidentialite': { fr: '/politique-de-confidentialite', en: '/privacy-policy' },
  'rdv/celestin': { fr: '/rdv/celestin', en: '/book/celestin' },
  'rdv/jessy': { fr: '/rdv/jessy', en: '/book/jessy' },
  realisations: { fr: '/realisations', en: '/work' },
  tarifs: { fr: '/tarifs', en: '/pricing' },
}

/**
 * Adresse publique d'une page sur un marché : préfixe du marché + chemin de la langue.
 * Ex. ('tarifs', '/en', 'en') → '/en/pricing' ; ('home', '', 'fr') → '/'.
 */
export function pathFor(id, prefix, lang) {
  const r = routes[id]
  if (!r) return undefined
  const p = r[lang]
  return prefix ? (p === '/' ? prefix : prefix + p) : p
}

/**
 * Réécritures Next pour les marchés préfixés : /en/pricing est servi par la route interne /l/en/tarifs.
 * @param {Record<string, { lang: string, prefix: string }>} markets
 */
export function localizedRewrites(markets) {
  return Object.entries(markets)
    .filter(([, m]) => m.prefix)
    .flatMap(([marketId, m]) =>
      Object.keys(routes).map((id) => ({
        source: pathFor(id, m.prefix, m.lang),
        destination: id === 'home' ? `/l/${marketId}` : `/l/${marketId}/${id}`,
      })),
    )
}
