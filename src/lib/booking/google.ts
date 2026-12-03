import { createSign } from 'node:crypto'

import type { BookingConfig } from './config'

const SCOPE = 'https://www.googleapis.com/auth/calendar'
const GMAIL_SCOPE = 'https://www.googleapis.com/auth/gmail.send'
const API = 'https://www.googleapis.com/calendar/v3'

type ServiceAccountKey = { client_email: string; private_key: string; token_uri: string }

const tokens = new Map<string, { value: string; expiresAt: number }>()

function readKey(): ServiceAccountKey {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_KEY
  if (!raw) throw new Error('GOOGLE_SERVICE_ACCOUNT_KEY manquante')
  const key = JSON.parse(raw) as ServiceAccountKey
  // Une clé collée dans un tableau de bord garde parfois les « \n » littéraux.
  key.private_key = key.private_key.replace(/\\n/g, '\n')
  return key
}

const b64 = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

/** Jeton d'accès du compte de service, agissant au nom de l'associé (délégation du domaine). */
async function accessToken(owner: string, scope: string = SCOPE): Promise<string> {
  const cacheKey = `${owner}|${scope}`
  const cached = tokens.get(cacheKey)
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.value
  const key = readKey()
  const now = Math.floor(Date.now() / 1000)
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: key.client_email,
    sub: owner,
    scope,
    aud: key.token_uri,
    iat: now,
    exp: now + 3600,
  })}`
  const signature = createSign('RSA-SHA256').update(unsigned).sign(key.private_key, 'base64url')
  const res = await fetch(key.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
    cache: 'no-store',
  })
  const data = (await res.json()) as { access_token?: string; expires_in?: number; error?: string }
  if (!data.access_token) throw new Error(`Authentification Google refusée (${data.error ?? res.status})`)
  tokens.set(cacheKey, { value: data.access_token, expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 })
  return data.access_token
}

async function call<T>(cfg: BookingConfig, path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${await accessToken(cfg.calendarOwner)}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
    cache: 'no-store',
  })
  const data = (await res.json()) as T & { error?: { message?: string } }
  if (!res.ok) throw new Error(`Google Agenda : ${data.error?.message ?? res.status}`)
  return data
}

export type BusyRange = { start: number; end: number }

/** Périodes occupées de l'agenda (tout événement « Occupé », y compris journée entière et absence). */
export async function getBusy(cfg: BookingConfig, timeMin: Date, timeMax: Date): Promise<BusyRange[]> {
  const data = await call<{ calendars: Record<string, { busy?: { start: string; end: string }[] }> }>(
    cfg,
    '/freeBusy',
    {
      method: 'POST',
      body: JSON.stringify({
        timeMin: timeMin.toISOString(),
        timeMax: timeMax.toISOString(),
        timeZone: cfg.timeZone,
        items: [{ id: 'primary' }],
      }),
    },
  )
  const busy = Object.values(data.calendars)[0]?.busy ?? []
  return busy.map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }))
}

export type NewEvent = {
  summary: string
  description: string
  start: Date
  end: Date
  attendee: { email: string; displayName: string }
}

export async function createEvent(cfg: BookingConfig, event: NewEvent): Promise<{ id?: string; htmlLink?: string; meetLink?: string }> {
  const data = await call<{ htmlLink?: string; hangoutLink?: string; id?: string }>(
    cfg,
    '/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all',
    {
      method: 'POST',
      body: JSON.stringify({
        summary: event.summary,
        description: event.description,
        start: { dateTime: event.start.toISOString(), timeZone: cfg.timeZone },
        end: { dateTime: event.end.toISOString(), timeZone: cfg.timeZone },
        attendees: [event.attendee],
        conferenceData: {
          createRequest: {
            requestId: crypto.randomUUID(),
            conferenceSolutionKey: { type: 'hangoutsMeet' },
          },
        },
        guestsCanModify: false,
      }),
    },
  )
  return { id: data.id, htmlLink: data.htmlLink, meetLink: data.hangoutLink }
}

export type HostNotice = {
  name: string
  email: string
  company: string
  situation: string
  budget: string
  message: string
  start: Date
  meetLink?: string
  eventLink?: string
}

const oneLineHeader = (value: string) => value.replace(/[\r\n]+/g, ' ').trim()

/**
 * Prévient l'associé par e-mail d'un nouveau rendez-vous (via Gmail, avec la même délégation que l'agenda).
 * Message interne, en français. Un échec ne doit jamais bloquer la réservation : l'appelant l'attrape.
 */
export async function notifyHost(cfg: BookingConfig, n: HostNotice): Promise<void> {
  const when = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: cfg.timeZone,
  }).format(n.start)
  const subject = `Nouveau rendez-vous : ${oneLineHeader(n.name)}, ${when}`
  const body = [
    `${n.name} vient de réserver un rendez-vous de ${cfg.slotMinutes} minutes.`,
    '',
    `Quand : ${when} (heure de ${cfg.timeZone})`,
    `Nom : ${n.name}`,
    `E-mail : ${n.email}`,
    n.company ? `Entreprise / produit : ${n.company}` : null,
    n.situation ? `Situation : ${n.situation}` : null,
    n.budget ? `Budget envisagé : ${n.budget}` : null,
    n.message ? `\nProjet :\n${n.message}` : null,
    '',
    n.meetLink ? `Visio : ${n.meetLink}` : null,
    n.eventLink ? `Agenda : ${n.eventLink}` : null,
  ]
    .filter((l): l is string => l !== null)
    .join('\r\n')

  const mime = [
    `From: ${cfg.calendarOwner}`,
    `To: ${cfg.calendarOwner}`,
    `Reply-To: ${oneLineHeader(n.email)}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(body).toString('base64'),
  ].join('\r\n')

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${await accessToken(cfg.calendarOwner, GMAIL_SCOPE)}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: Buffer.from(mime).toString('base64url') }),
    cache: 'no-store',
  })
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: { message?: string } }
    throw new Error(`Gmail : ${data.error?.message ?? res.status}`)
  }
}
