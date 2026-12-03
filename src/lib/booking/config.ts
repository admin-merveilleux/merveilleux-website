/**
 * Règles de réservation du site.
 *
 * Les valeurs ci-dessous sont les valeurs par défaut. Elles sont modifiables dans le
 * back-office Payload (Réservations › Réglages) ; ce fichier sert de repli si la base
 * est indisponible ou si un réglage est vide.
 * Les indisponibilités (vacances, réunions…) viennent de Google Agenda : tout événement
 * « Occupé » retire les créneaux qu'il recouvre.
 */
export type BookingConfig = {
  timeZone: string
  /** Agenda Google Workspace qui reçoit les rendez-vous. */
  calendarOwner: string
  hostName: string
  slotMinutes: number
  /** Jours ouvrés proposés (0 = dimanche … 6 = samedi). */
  weekdays: number[]
  dayStart: string
  dayEnd: string
  /** Délai minimum avant un rendez-vous. */
  minNoticeHours: number
  /** Jusqu'à combien de jours à l'avance on peut réserver. */
  horizonDays: number
  /** Durée de mise en cache des disponibilités Google. */
  cacheSeconds: number
}

export const DEFAULT_BOOKING: BookingConfig = {
  timeZone: 'Europe/Paris',
  calendarOwner: process.env.BOOKING_CALENDAR_OWNER || 'celestin@merveilleux.design',
  hostName: 'Célestin Lebéhot',
  slotMinutes: 30,
  weekdays: [1, 2, 3, 4, 5],
  dayStart: '10:00',
  dayEnd: '17:00',
  minNoticeHours: 4,
  horizonDays: 30,
  cacheSeconds: 60,
}

export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
