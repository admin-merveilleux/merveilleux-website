import config from '@payload-config'
import { getPayload } from 'payload'

import { DEFAULT_BOOKING, TIME_PATTERN, type BookingConfig } from './config'

const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const

const num = (value: unknown, fallback: number, min: number, max: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback

const time = (value: unknown, fallback: string) =>
  typeof value === 'string' && TIME_PATTERN.test(value) ? value : fallback

/** Réglages saisis dans le back-office, avec repli sur les valeurs par défaut. */
export async function getBookingConfig(): Promise<BookingConfig> {
  try {
    const payload = await getPayload({ config })
    const s = (await payload.findGlobal({ slug: 'booking-settings', depth: 0, overrideAccess: true })) as unknown as Record<string, unknown>

    const weekdays = DAYS.flatMap((name, index) => (s[name] === true ? [index] : []))
    const dayStart = time(s.dayStart, DEFAULT_BOOKING.dayStart)
    const dayEnd = time(s.dayEnd, DEFAULT_BOOKING.dayEnd)
    const valid = dayStart < dayEnd

    return {
      ...DEFAULT_BOOKING,
      calendarOwner:
        typeof s.calendarOwner === 'string' && s.calendarOwner ? s.calendarOwner : DEFAULT_BOOKING.calendarOwner,
      hostName: typeof s.hostName === 'string' && s.hostName ? s.hostName : DEFAULT_BOOKING.hostName,
      slotMinutes: num(s.slotMinutes, DEFAULT_BOOKING.slotMinutes, 5, 240),
      weekdays: weekdays.length ? weekdays : DEFAULT_BOOKING.weekdays,
      dayStart: valid ? dayStart : DEFAULT_BOOKING.dayStart,
      dayEnd: valid ? dayEnd : DEFAULT_BOOKING.dayEnd,
      minNoticeHours: num(s.minNoticeHours, DEFAULT_BOOKING.minNoticeHours, 0, 24 * 14),
      horizonDays: num(s.horizonDays, DEFAULT_BOOKING.horizonDays, 1, 180),
    }
  } catch (error) {
    // Table pas encore créée, base indisponible… : le site continue avec les valeurs par défaut.
    console.error('[booking] réglages indisponibles, valeurs par défaut utilisées', error instanceof Error ? error.message : error)
    return DEFAULT_BOOKING
  }
}
