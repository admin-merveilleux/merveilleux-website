/**
 * Marchés du site : une langue + un pays (ou « international »).
 *
 * - `lang`      : langue de la copy (src/content/copy/<lang>/…).
 * - `prefix`    : préfixe d'URL. Le français de France reste à la racine pour garder le référencement actuel.
 * - `hreflang`  : valeur annoncée à Google dans les balises alternate.
 * - `country`   : pays affiché dans le sélecteur du footer (INT = international).
 * - `pair`      : le même pays dans l'autre langue, pour le sélecteur de langue en haut.
 * - `currency`  : devise des prix (grille dans prices.mjs).
 * - `tax`       : mention fiscale qui remplace « HT » / « excl. VAT » ('' = aucune).
 * - `cii`       : true si le Crédit d'Impôt Innovation concerne ce marché (entreprises françaises).
 * - `place`     : « en Belgique », « in Canada »… dans la langue du marché, pour le bandeau de suggestion.
 *
 * Ajouter un marché :
 *   1. ajouter une entrée ici ;
 *   2. ajouter son pays dans `countries` ci-dessous si besoin ;
 *   3. créer seulement les textes qui changent dans src/content/copy/_markets/<marché>/<page>.json.
 *      Prix, devise, mention de TVA et phrases sur le CII sont adaptés automatiquement (src/i18n/localize.ts).
 *
 * Fichier .mjs pour être lu aussi par next.config.mjs.
 */
// remote : marché lointain, on y présente le studio comme français et à distance plutôt qu'à Lyon et Paris (copy/_remote/).
export const markets = {
  'fr-FR': { lang: 'fr', country: 'FR', prefix: '', hreflang: 'fr-FR', pair: 'en', currency: 'EUR', tax: 'HT', cii: true, place: 'en France' },
  'fr-BE': { lang: 'fr', country: 'BE', prefix: '/fr-be', hreflang: 'fr-BE', pair: 'en', currency: 'EUR', tax: 'HTVA', cii: false, place: 'en Belgique' },
  'fr-CH': { lang: 'fr', country: 'CH', prefix: '/fr-ch', hreflang: 'fr-CH', pair: 'en-CH', currency: 'CHF', tax: 'HT', cii: false, place: 'en Suisse' },
  'fr-CA': { lang: 'fr', country: 'CA', prefix: '/fr-ca', hreflang: 'fr-CA', pair: 'en-CA', currency: 'CAD', tax: 'avant taxes', cii: false, place: 'au Canada', remote: true },
  en: { lang: 'en', country: 'INT', prefix: '/en', hreflang: 'en', pair: 'fr-FR', currency: 'EUR', tax: 'excl. VAT', cii: true, place: 'outside France', remote: true },
  'en-CH': { lang: 'en', country: 'CH', prefix: '/en-ch', hreflang: 'en-CH', pair: 'fr-CH', currency: 'CHF', tax: 'excl. VAT', cii: false, place: 'in Switzerland', remote: true },
  'en-US': { lang: 'en', country: 'US', prefix: '/en-us', hreflang: 'en-US', pair: 'fr-FR', currency: 'USD', tax: '', cii: false, place: 'in the United States', remote: true },
  'en-CA': { lang: 'en', country: 'CA', prefix: '/en-ca', hreflang: 'en-CA', pair: 'fr-CA', currency: 'CAD', tax: 'before tax', cii: false, place: 'in Canada', remote: true },
}

/**
 * Pays du sélecteur du footer, dans l'ordre d'affichage : le menu s'ouvre au-dessus du bouton,
 * donc les pays les plus importants sont en bas, au plus près du curseur.
 * Pour chaque langue, le marché vers lequel mène le pays. Le pays choisi l'emporte : on garde la langue
 * du visiteur si le pays l'a (Canada, Suisse), sinon on passe dans la langue du pays (France depuis l'anglais → français).
 */
export const countries = {
  BE: { fr: 'fr-BE', en: 'fr-BE' },
  CH: { fr: 'fr-CH', en: 'en-CH' },
  CA: { fr: 'fr-CA', en: 'en-CA' },
  US: { fr: 'en-US', en: 'en-US' },
  FR: { fr: 'fr-FR', en: 'fr-FR' },
  INT: { fr: 'en', en: 'en' },
}

/** Langues proposées par le sélecteur du haut : code affiché et nom dans la langue elle-même. */
export const languages = {
  fr: { label: 'FR', name: 'Français' },
  en: { label: 'EN', name: 'English' },
}
