import { escapeHtml, firstName, sendTemplate, type TemplateSend } from '@/lib/resend'

import type { BookingConfig } from './config'

/**
 * E-mails de rendez-vous envoyés par Resend (équipe merveilleux, domaine merveilleux.design, région UE).
 * Les templates vivent dans Resend ; on les appelle par leur alias :
 *   P10 prospect-booking-confirmed : confirmation au prospect
 *   P20 prospect-booking-reminder  : rappel au prospect, la veille
 *   A10 admin-booking-new          : notification à l'associé
 */

/** Le rappel part 24 h avant ; pas de rappel si le rendez-vous est dans moins de 30 h. */
const REMINDER_LEAD_MS = 24 * 3_600_000
const REMINDER_MIN_MS = 30 * 3_600_000

export { resendEnabled } from '@/lib/resend'

/** « mardi 15 décembre à 10:00 (heure de Paris) » */
export function dateLabel(start: Date, timeZone: string) {
  const when = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(start)
  const city = timeZone === 'Europe/Paris' ? 'Paris' : timeZone
  return `${when} (heure de ${city})`
}

const send = (s: Omit<TemplateSend, 'flow'>) => sendTemplate({ ...s, flow: 'booking' })

export type BookingMail = {
  name: string
  email: string
  company: string
  situation: string
  budget: string
  message: string
  start: Date
  meetLink?: string
  eventLink?: string
  /** Langue de la page de réservation. Les templates prospect n'existent qu'en français. */
  lang: string
}

/**
 * Envoie les e-mails d'un nouveau rendez-vous. Chaque envoi est indépendant : un échec est journalisé
 * et n'empêche ni les autres envois ni la réservation.
 */
export async function sendBookingMails(cfg: BookingConfig, b: BookingMail): Promise<void> {
  const key = `${cfg.calendarOwner}:${b.start.toISOString()}`
  const when = dateLabel(b.start, cfg.timeZone)
  const meetUrl = b.meetLink ?? 'https://meet.google.com/'
  const prospect = {
    first_name: escapeHtml(firstName(b.name)),
    host_name: escapeHtml(firstName(cfg.hostName)),
    date_label: when,
    meet_url: meetUrl,
  }

  const jobs: Promise<void>[] = [
    send({
      template: 'admin-booking-new',
      to: cfg.calendarOwner,
      replyTo: b.email,
      idempotencyKey: `${key}:a10`,
      variables: {
        first_name: escapeHtml(firstName(cfg.hostName)),
        prospect_name: escapeHtml(b.name),
        prospect_email: escapeHtml(b.email),
        date_label: when,
        cta_url: b.eventLink ?? 'https://calendar.google.com/',
        company: escapeHtml(b.company || '—'),
        situation: escapeHtml(b.situation || '—'),
        budget: escapeHtml(b.budget || '—'),
        message: escapeHtml(b.message || 'Pas de description.'),
      },
    }),
  ]

  // Pas de P10/P20 en anglais pour l'instant (décision du 9 décembre 2026, voir docs/emails.md) :
  // les réservations depuis une page en anglais ne reçoivent que l'invitation Google.
  if (b.lang === 'fr') {
    jobs.push(
      send({
        template: 'prospect-booking-confirmed',
        to: b.email,
        replyTo: cfg.calendarOwner,
        idempotencyKey: `${key}:p10`,
        variables: prospect,
      }),
    )
    if (b.start.getTime() - Date.now() >= REMINDER_MIN_MS) {
      jobs.push(
        send({
          template: 'prospect-booking-reminder',
          to: b.email,
          replyTo: cfg.calendarOwner,
          idempotencyKey: `${key}:p20`,
          scheduledAt: new Date(b.start.getTime() - REMINDER_LEAD_MS),
          variables: prospect,
        }),
      )
    }
  }

  const results = await Promise.allSettled(jobs)
  for (const r of results) {
    if (r.status === 'rejected') console.error('[booking] e-mail non envoyé', r.reason instanceof Error ? r.reason.message : r.reason)
  }
}
