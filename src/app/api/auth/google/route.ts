import crypto from 'crypto'
import { NextResponse } from 'next/server'

import {
  ALLOWED_DOMAIN,
  CALLBACK_PATH,
  OAUTH_COOKIE,
  googleCredentials,
  publicOrigin,
  safeRedirect,
} from '@/lib/google-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const random = () => crypto.randomBytes(32).toString('base64url')

/** Départ vers Google. */
export async function GET(req: Request) {
  const origin = publicOrigin(req)
  const credentials = googleCredentials()
  if (!credentials) {
    console.error('[auth] GOOGLE_OAUTH_CLIENT_ID ou GOOGLE_OAUTH_CLIENT_SECRET manquant')
    return NextResponse.redirect(`${origin}/admin/login?error=config`)
  }

  const state = random()
  const nonce = random()
  const verifier = random()
  const redirect = safeRedirect(new URL(req.url).searchParams.get('redirect'))

  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: credentials.clientId,
    redirect_uri: `${origin}${CALLBACK_PATH}`,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    nonce,
    code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
    hd: ALLOWED_DOMAIN,
    prompt: 'select_account',
  }).toString()

  const response = NextResponse.redirect(url)
  response.cookies.set(OAUTH_COOKIE, JSON.stringify({ state, nonce, verifier, redirect }), {
    path: CALLBACK_PATH,
    httpOnly: true,
    secure: origin.startsWith('https://'),
    sameSite: 'lax',
    maxAge: 600,
  })
  return response
}
