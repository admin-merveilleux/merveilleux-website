/**
 * Connexion de l'équipe avec Google (OpenID Connect, code + PKCE), sans service intermédiaire.
 * Réservée aux comptes Google Workspace @merveilleux.design.
 */
export const ALLOWED_DOMAIN = 'merveilleux.design'
export const OAUTH_COOKIE = 'mux-google-oauth'
export const CALLBACK_PATH = '/api/auth/google/callback'

/** Adresse publique vue par le navigateur (le site est derrière un proxy). */
export function publicOrigin(req: Request): string {
  const url = new URL(req.url)
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || url.host
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0] || url.protocol.replace(':', '')
  return `${proto}://${host}`
}

/** Uniquement un chemin de ce site : jamais de redirection vers une adresse externe. */
export function safeRedirect(value: string | null | undefined): string {
  return value && /^\/(?![/\\])[\w\-/]*$/.test(value) ? value : '/admin'
}

export function googleCredentials() {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET
  return clientId && clientSecret ? { clientId, clientSecret } : null
}

/**
 * Vérifie les informations du jeton d'identité.
 * Le jeton vient directement de Google par HTTPS en réponse à notre échange de code
 * (OpenID Connect Core, 3.1.3.7) : il ne passe jamais par le navigateur.
 */
export function readIdentity(idToken: string, clientId: string, nonce: string) {
  const claims = JSON.parse(Buffer.from(idToken.split('.')[1] ?? '', 'base64url').toString('utf8'))
  const email = String(claims.email ?? '').toLowerCase().trim()
  const valid =
    ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss) &&
    claims.aud === clientId &&
    claims.nonce === nonce &&
    Number(claims.exp) * 1000 > Date.now()
  const allowed =
    valid &&
    claims.email_verified === true &&
    claims.hd === ALLOWED_DOMAIN &&
    email.endsWith(`@${ALLOWED_DOMAIN}`)
  return allowed ? { email, name: claims.name ? String(claims.name) : undefined } : null
}
