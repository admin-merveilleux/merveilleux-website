import { NextResponse } from 'next/server'

import config from '@payload-config'
import { getPayload } from 'payload'

import { createEvent, notifyHost } from '@/lib/booking/google'
import { UnknownHostError } from '@/lib/booking/hosts'
import { resendEnabled, sendBookingMails } from '@/lib/booking/mail'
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
    const lang = clean(body.lang, 5) === 'fr' ? 'fr' : 'en'
    // Le prospect voit cette description dans son invitation : on l'écrit pour lui.
    // Ses réponses (situation, budget, projet) vont à l'associé par e-mail et dans le back-office.
    const hostFirst = cfg.hostName.split(' ')[0]
    const description = (
      lang === 'fr'
        ? [
            `Votre rendez-vous de ${cfg.slotMinutes} minutes avec ${hostFirst}, de merveilleUX. Le lien de la visio Google Meet est dans cette invitation.`,
            '',
            'Pour préparer l’appel :',
            '• Montrez-nous ce que vous avez : une idée, un tableur, des maquettes ou votre produit.',
            '• Pensez à ce que vous voulez gagner : des ventes, du temps, moins d’erreurs.',
            '• Pas besoin de cahier des charges.',
            '',
            `Un empêchement ? Écrivez à ${cfg.calendarOwner} et on trouve un autre créneau.`,
            '',
            'https://merveilleux.design',
          ]
        : [
            `Your ${cfg.slotMinutes}-minute call with ${hostFirst} from merveilleUX. The Google Meet link is in this invitation.`,
            '',
            'To prepare for the call:',
            '• Show us what you have: an idea, a spreadsheet, mock-ups or your product.',
            '• Think about what you want to gain: sales, time, fewer mistakes.',
            '• No specification needed.',
            '',
            `Can’t make it? Write to ${cfg.calendarOwner} and we’ll find another slot.`,
            '',
            'https://merveilleux.design',
          ]
    ).join('\n')

    const event = await createEvent(cfg, {
      summary: `${name} × merveilleUX`,
      description,
      start: slot.start,
      end: slot.end,
      attendee: { email, displayName: name },
    })
    invalidateAvailability()

    // E-mails : confirmation et rappel au prospect, notification à l'associé (Resend).
    // Sans clé Resend, l'associé est prévenu par Gmail comme avant. Un échec ne doit jamais annuler la réservation.
    const notice = {
      name,
      email,
      company,
      situation,
      budget,
      message,
      start: slot.start,
      meetLink: event.meetLink,
      eventLink: event.htmlLink,
    }
    try {
      if (resendEnabled()) await sendBookingMails(cfg, { ...notice, lang })
      else await notifyHost(cfg, notice)
    } catch (error) {
      console.error('[booking] e-mails non envoyés', error instanceof Error ? error.message : error)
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
