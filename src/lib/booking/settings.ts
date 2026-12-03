import config from '@payload-config'
import { getPayload } from 'payload'

import { DEFAULT_BOOKING, TIME_PATTERN, type BookingConfig } from './config'
import { DEFAULT_HOST, HOST_DEFAULTS, isDefaultHost, UnknownHostError } from './hosts'

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const

const num = (value: unknown, fallback: number, min: number, max: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback

const time = (value: unknown, fallback: string) =>
  typeof value === 'string' && TIME_PATTERN.test(value) ? value : fallback

/**
 * Réglages d'une personne, saisis dans le back-office (Réservations › Personnes reçues),
 * avec repli sur les valeurs par défaut si la fiche manque ou si la base est indisponible.
 */
export async function getBookingConfig(host: string | null | undefined): Promise<BookingConfig> {
  const slug = host || DEFAULT_HOST
  const base: BookingConfig = { ...DEFAULT_BOOKING, ...HOST_DEFAULTS[slug] }

  let s: Record<string, unknown> | undefined
  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection: 'booking-hosts',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    s = found.docs[0] as unknown as Record<string, unknown> | undefined
  } catch (error) {
    // Table pas encore créée, base indisponible… : le site continue avec les valeurs par défaut.
    console.error('[booking] réglages indisponibles, valeurs par défaut utilisées', error instanceof Error ? error.message : error)
  }

  if (!s) {
    if (!isDefaultHost(slug)) throw new UnknownHostError(slug)
    return base
  }
  if (s.active === false) throw new UnknownHostError(slug)

  const weekdays = DAYS.flatMap((name, index) => (s[name] === true ? [index] : []))
  const dayStart = time(s.dayStart, base.dayStart)
  const dayEnd = time(s.dayEnd, base.dayEnd)
  const valid = dayStart < dayEnd

  return {
    ...base,
    calendarOwner: typeof s.calendarOwner === 'string' && s.calendarOwner ? s.calendarOwner : base.calendarOwner,
    hostName: typeof s.name === 'string' && s.name ? s.name : base.hostName,
    slotMinutes: num(s.slotMinutes, base.slotMinutes, 5, 240),
    weekdays: weekdays.length ? weekdays : base.weekdays,
    dayStart: valid ? dayStart : base.dayStart,
    dayEnd: valid ? dayEnd : base.dayEnd,
    minNoticeHours: num(s.minNoticeHours, base.minNoticeHours, 0, 24 * 14),
    horizonDays: num(s.horizonDays, base.horizonDays, 1, 180),
  }
}
