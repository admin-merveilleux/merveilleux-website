import type { CountryId } from './markets'

/**
 * Petits drapeaux du sélecteur de pays (SVG, 3:2). Pas d'emoji : Windows les affiche en lettres.
 * Simplifiés exprès : ils doivent rester lisibles à 20 px de large.
 */
const svg = (body: string) =>
  `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true" focusable="false"><g clip-path="inset(0 round 3px)">${body}</g></svg>`

const vertical = (a: string, b: string, c: string) =>
  `<rect width="10" height="20" fill="${a}"/><rect x="10" width="10" height="20" fill="${b}"/><rect x="20" width="10" height="20" fill="${c}"/>`

export const flags: Record<CountryId, string> = {
  FR: svg(vertical('#0055A4', '#FFFFFF', '#EF4135')),
  BE: svg(vertical('#1A1A1A', '#FDDA24', '#EF3340')),
  // Le drapeau suisse est carré : même hauteur que les autres, centré dans la même largeur.
  CH: '<svg class="flag flag--square" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><g clip-path="inset(0 round 3px)"><rect width="20" height="20" fill="#DA291C"/><rect x="8.25" y="4" width="3.5" height="12" fill="#fff"/><rect x="4" y="8.25" width="12" height="3.5" fill="#fff"/></g></svg>',
  CA: svg(
    '<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#D52B1E"/><rect x="22.5" width="7.5" height="20" fill="#D52B1E"/>' +
      '<path d="M15 4.5l1.1 2.2 1.6-.6-.5 3 1.8-1.4.4 1.2 1.6-.3-.9 2 1 .6-3.6 2.3.3 1.3-2.4-.4V17h-.8v-2.6l-2.4.4.3-1.3-3.6-2.3 1-.6-.9-2 1.6.3.4-1.2 1.8 1.4-.5-3 1.6.6z" fill="#D52B1E"/>',
  ),
  US: svg(
    '<rect width="30" height="20" fill="#fff"/>' +
      [0, 3, 6, 9, 12, 15, 18].map((y) => `<rect y="${y}" width="30" height="1.6" fill="#B22234"/>`).join('') +
      '<rect width="13" height="10.6" fill="#3C3B6E"/>',
  ),
  INT:
    '<svg class="flag flag--globe" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
}
