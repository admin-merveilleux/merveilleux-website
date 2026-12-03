import type { BookingConfig } from './config'
import { getBusy, type BusyRange } from './google'

const TZ = 'Europe/Paris'

/** Décalage (ms) du fuseau Europe/Paris à un instant donné, heure d'été comprise. */
function tzOffset(utc: number): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TZ,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
      .formatToParts(new Date(utc))
      .map((x) => [x.type, x.value]),
  )
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
  return asUtc - Math.floor(utc / 1000) * 1000
}

/** Heure murale Paris -> instant UTC. */
function parisToUtc(date: string, time: string): number {
  const [y, m, d] = date.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  const guess = Date.UTC(y, m - 1, d, h, mi)
  return guess - tzOffset(guess - tzOffset(guess))
}

function parisToday(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date())
}

function addDays(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}

const pad = (n: number) => String(n).padStart(2, '0')

function easter(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(Date.UTC(year, month - 1, day))
}

const holidayCache = new Map<number, Set<string>>()

/** Jours fériés français (fixes + lundi de Pâques, Ascension, lundi de Pentecôte). */
function holidays(year: number): Set<string> {
  const hit = holidayCache.get(year)
  if (hit) return hit
  const set = new Set(
    ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].map((x) => `${year}-${x}`),
  )
  const e = easter(year)
  for (const offset of [1, 39, 50]) {
    set.add(new Date(e.getTime() + offset * 86_400_000).toISOString().slice(0, 10))
  }
  holidayCache.set(year, set)
  return set
}

const isHoliday = (date: string) => holidays(Number(date.slice(0, 4))).has(date)

function weekday(date: string): number {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/** Tous les créneaux théoriquement proposables (règles du site, avant Google Agenda). */
function candidateSlots(cfg: BookingConfig): { date: string; time: string; start: number; end: number }[] {
  const out: { date: string; time: string; start: number; end: number }[] = []
  const earliest = Date.now() + cfg.minNoticeHours * 3_600_000
  const today = parisToday()
  const first = toMinutes(cfg.dayStart)
  const last = toMinutes(cfg.dayEnd)
  for (let i = 0; i <= cfg.horizonDays; i++) {
    const date = addDays(today, i)
    if (!cfg.weekdays.includes(weekday(date)) || isHoliday(date)) continue
    for (let t = first; t + cfg.slotMinutes <= last; t += cfg.slotMinutes) {
      const time = `${pad(Math.floor(t / 60))}:${pad(t % 60)}`
      const start = parisToUtc(date, time)
      if (start < earliest) continue
      out.push({ date, time, start, end: start + cfg.slotMinutes * 60_000 })
    }
  }
  return out
}

const overlaps = (busy: BusyRange[], start: number, end: number) =>
  busy.some((b) => b.start < end && b.end > start)

let cache: { key: string; at: number; days: Record<string, string[]> } | null = null

/** Créneaux libres par jour : règles du site moins les périodes occupées de Google Agenda. */
export async function listAvailability(cfg: BookingConfig): Promise<Record<string, string[]>> {
  // Le cache est lié aux réglages : modifier les horaires dans le back-office s'applique tout de suite.
  const key = JSON.stringify(cfg)
  if (cache && cache.key === key && Date.now() - cache.at < cfg.cacheSeconds * 1000) return cache.days
  const slots = candidateSlots(cfg)
  const days: Record<string, string[]> = {}
  if (slots.length) {
    const busy = await getBusy(cfg, new Date(slots[0].start), new Date(slots[slots.length - 1].end))
    for (const s of slots) {
      if (overlaps(busy, s.start, s.end)) continue
      ;(days[s.date] ??= []).push(s.time)
    }
  }
  cache = { key, at: Date.now(), days }
  return days
}

export function invalidateAvailability() {
  cache = null
}

/** Vérification en direct d'un créneau précis, juste avant la réservation. */
export async function resolveSlot(
  cfg: BookingConfig,
  date: string,
  time: string,
): Promise<{ start: Date; end: Date } | null> {
  const slot = candidateSlots(cfg).find((s) => s.date === date && s.time === time)
  if (!slot) return null
  const busy = await getBusy(cfg, new Date(slot.start), new Date(slot.end))
  if (overlaps(busy, slot.start, slot.end)) return null
  return { start: new Date(slot.start), end: new Date(slot.end) }
}
