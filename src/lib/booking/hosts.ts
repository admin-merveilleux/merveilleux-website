import type { BookingConfig } from './config'

/**
 * Personnes qui reçoivent des rendez-vous : une page par personne (/rdv-celestin, /rdv-jessy).
 * Les réglages se modifient dans le back-office (Réservations › Personnes reçues).
 * Ces valeurs ne servent que de repli si la fiche n'existe pas encore ou si la base est indisponible.
 */
export const DEFAULT_HOST = 'celestin'

export const HOST_DEFAULTS: Record<string, Partial<BookingConfig>> = {
  celestin: {},
  jessy: { calendarOwner: 'jessy@merveilleux.design', hostName: 'Jessy Nankou' },
}

export const isDefaultHost = (host: string) => Object.hasOwn(HOST_DEFAULTS, host)

/** Personne inconnue, ou dont la page est désactivée dans le back-office. */
export class UnknownHostError extends Error {}
