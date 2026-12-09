import { NextResponse } from 'next/server'

import { escapeHtml, firstName, resendEnabled, sendTemplate } from '@/lib/resend'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * Demande de l'e-book « Maîtrisez l'art du color system ».
 * Envoie le lien de téléchargement au visiteur (P30) et prévient l'équipe (A20).
 * Rien n'est stocké sur le site : le contact arrive dans la boîte hello@ via A20.
 */

const EBOOK_PATH = '/downloads/e-book-color-system-merveilleux.pdf'
const NOTIFY_TO = process.env.EBOOK_NOTIFY_TO || 'hello@merveilleux.design'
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

const oneLine = (value: unknown, max: number) =>
  typeof value === 'string' ? value.replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : ''

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  if (tooMany(ip)) return NextResponse.json({ error: 'rate_limited' }, { status: 429 })

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'invalid' }, { status: 400 })
  }

  const downloadUrl = new URL(EBOOK_PATH, process.env.NEXT_PUBLIC_SITE_URL || 'https://merveilleux.design').toString()

  // Champ piège : un humain ne le remplit jamais. On répond comme si tout allait bien.
  if (oneLine(body.website, 200)) return NextResponse.json({ ok: true, url: EBOOK_PATH })

  const name = oneLine(body.name, 120)
  const email = oneLine(body.email, 200)
  const company = oneLine(body.company, 200)
  const recontact = body.recontact === true || body.recontact === 'on'
  if (name.length < 2 || !EMAIL.test(email)) return NextResponse.json({ error: 'invalid' }, { status: 400 })

  if (!resendEnabled()) {
    console.error('[ebook] RESEND_API_KEY manquante : e-book non envoyé')
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }

  const day = new Date().toISOString().slice(0, 10)
  const results = await Promise.allSettled([
    sendTemplate({
      template: 'prospect-ebook-colors',
      to: email,
      replyTo: 'hello@merveilleux.design',
      idempotencyKey: `ebook:${email}:${day}:p30`,
      flow: 'ebook',
      variables: { first_name: escapeHtml(firstName(name)), download_url: downloadUrl },
    }),
    sendTemplate({
      template: 'admin-ebook-download',
      to: NOTIFY_TO,
      replyTo: email,
      idempotencyKey: `ebook:${email}:${day}:a20`,
      flow: 'ebook',
      variables: {
        prospect_name: escapeHtml(name),
        prospect_email: escapeHtml(email),
        company: escapeHtml(company || '—'),
        recontact: recontact ? 'oui' : 'non',
      },
    }),
  ])
  for (const r of results) {
    if (r.status === 'rejected') console.error('[ebook] e-mail non envoyé', r.reason instanceof Error ? r.reason.message : r.reason)
  }

  // Le lien est aussi rendu à la page : le visiteur peut télécharger tout de suite.
  return NextResponse.json({ ok: true, url: EBOOK_PATH, sent: results[0].status === 'fulfilled' })
}
