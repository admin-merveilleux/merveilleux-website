/**
 * Affichage des auteurs du blog. Le nom et le rôle ne sont saisis qu'une fois (en français) dans Payload :
 * en anglais, on retire les accents du nom (Celestin Lebehot, comme sur le site EN) et on traduit le rôle.
 */

/** Rôles affichés sur le site (accueil, studio), en français → anglais. */
const ROLE_EN: Record<string, string> = {
  'Associé · Stratégie, métier & rentabilité': 'Co-founder · Strategy, business & profitability',
  'Associé · Conception produit, DA & Design System': 'Co-founder · Product design, art direction & Design System',
}

/** Photos des associés déjà servies par le site, tant que les fiches Auteurs de Payload n'ont pas d'avatar. */
export const AUTHOR_AVATARS: Record<string, string> = {
  'Célestin Lebéhot': '/home/assets/celestin-avatar.webp',
  'Jessy Nankou': '/home/assets/jessy-avatar.webp',
}

/** Couleur de chaque associé, comme sur l'accueil : rose pour Célestin, vert pour Jessy. */
export const AUTHOR_COLORS: Record<string, string> = {
  'Célestin Lebéhot': 'var(--accent)',
  'Jessy Nankou': 'var(--highlight)',
}

const stripAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')

export function authorName(name: string, en: boolean) {
  return en ? stripAccents(name) : name
}

export function authorRole(role: string, en: boolean) {
  if (!en) return role
  return ROLE_EN[role] ?? role.replace(/^Co-fondateur/, 'Co-founder').replace(/^Associé/, 'Co-founder')
}
