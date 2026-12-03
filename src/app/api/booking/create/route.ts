import { NextResponse } from 'next/server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { createEvent, notifyHost } from '@/lib/booking/google'
import { UnknownHostError } from '@/lib/booking/hosts'
import { getBookingConfig } from '@/lib/booking/settings'
import { invalidateAvailability, resolveSlot } from '@/lib/booking/slots'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/

// Limite simple par adresse IP : 5 demandes par 10 minutes.
const hits = new Map<string, number[]>()
function tooMany(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 5
}

/** Texte brut, sans caractères de contrôle, borné. */
const clean = (value: unknown, max: number) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : ''

const oneLine = (value: unknown, max: number) => clean(value, max).replace(/\s+/g, ' ')

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (tooMany(ip)) return NextResponse.json({ error: 'rate_limited' }, { status: 429 })

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }

  // Champ piège : un humain ne le remplit jamais. On répond « ok » pour ne rien révéler.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true })

  const host = clean(body.host, 40)
  const date = clean(body.date, 10)
  const time = clean(body.time, 5)
  const name = oneLine(body.name, 120)
  const email = oneLine(body.email, 200)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || name.length < 2 || !EMAIL.test(email)) {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }

  try {
    const cfg = await getBookingConfig(host)
    const slot = await resolveSlot(cfg, date, time)
    if (!slot) {
      invalidateAvailability()
      return NextResponse.json({ error: 'slot_taken' }, { status: 409 })
    }

    const situation = oneLine(body.situation, 200)
    const budget = oneLine(body.budget, 100)
    const company = oneLine(body.company, 200)
    const message = clean(body.message, 2000)
    const description = [
      'Rendez-vous réservé depuis le site merveilleUX.',
      '',
      `Nom : ${name}`,
      `E-mail : ${email}`,
      company ? `Entreprise / produit : ${company}` : null,
      situation ? `Situation : ${situation}` : null,
      budget ? `Budget envisagé : ${budget}` : null,
      message ? `\nProjet :\n${message}` : null,
    ]
      .filter((l): l is string => l !== null)
      .join('\n')

    const event = await createEvent(cfg, {
      summary: `Rendez-vous merveilleUX · ${name}`,
      description,
      start: slot.start,
      end: slot.end,
      attendee: { email, displayName: name },
    })
    invalidateAvailability()

    // Mail à l'associé. Un échec (autorisation Gmail manquante, etc.) ne doit pas annuler la réservation.
    try {
      await notifyHost(cfg, {
        name,
        email,
        company,
        situation,
        budget,
        message,
        start: slot.start,
        meetLink: event.meetLink,
        eventLink: event.htmlLink,
      })
    } catch (error) {
      console.error('[booking] mail à l’associé non envoyé', error instanceof Error ? error.message : error)
    }

    // Trace dans le back-office. Un échec ici ne doit pas annuler un rendez-vous déjà créé.
    try {
      const payload = await getPayload({ config })
      await payload.create({
        collection: 'reservations',
        overrideAccess: true,
        data: {
          startAt: slot.start.toISOString(),
          endAt: slot.end.toISOString(),
          name,
          email,
          company,
          situation,
          budget,
          message,
          meetLink: event.meetLink ?? undefined,
          googleEventId: event.id,
          host: host || 'celestin',
        },
      })
    } catch (error) {
      console.error('[booking] réservation créée sur Google mais non enregistrée dans Payload', error instanceof Error ? error.message : error)
    }

    return NextResponse.json({
      ok: true,
      start: slot.start.toISOString(),
      timeZone: cfg.timeZone,
      meetLink: event.meetLink ?? null,
    })
  } catch (error) {
    if (error instanceof UnknownHostError) return NextResponse.json({ error: 'unknown_host' }, { status: 404 })
    console.error('[booking] réservation impossible', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
}
