/**
 * Envoi d'e-mails par Resend (équipe merveilleux, domaine merveilleux.design, région UE).
 * Les templates vivent dans Resend et sont appelés par leur alias (P10, A10…).
 * Sans RESEND_API_KEY (en local, par exemple), `resendEnabled()` le dit à l'appelant.
 */

export const resendEnabled = () => Boolean(process.env.RESEND_API_KEY)

/** Les variables des templates sont insérées telles quelles dans le HTML : on échappe tout ce qui vient du visiteur. */
export const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0] ?? fullName

export type TemplateSend = {
  template: string
  to: string
  replyTo?: string
  variables: Record<string, string>
  scheduledAt?: Date
  /** Évite d'envoyer deux fois le même e-mail si la requête est rejouée. */
  idempotencyKey: string
  flow: string
}

export async function sendTemplate(s: TemplateSend): Promise<void> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': s.idempotencyKey,
    },
    body: JSON.stringify({
      to: s.to,
      reply_to: s.replyTo,
      template: { id: s.template, variables: s.variables },
      scheduled_at: s.scheduledAt?.toISOString(),
      tags: [{ name: 'flow', value: s.flow }],
    }),
    cache: 'no-store',
  })
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { message?: string }
    throw new Error(`Resend ${s.template} : ${data.message ?? res.status}`)
  }
}
