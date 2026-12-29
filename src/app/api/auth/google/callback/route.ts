import crypto from 'crypto'
import { NextResponse, type NextRequest } from 'next/server'
import { getPayload, jwtSign, generatePayloadCookie } from 'payload'
import config from '@payload-config'

import {
  CALLBACK_PATH,
  OAUTH_COOKIE,
  googleCredentials,
  publicOrigin,
  readIdentity,
  safeRedirect,
} from '@/lib/google-auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Retour de Google : vérifie l'identité puis ouvre la session Payload. */
export async function GET(req: NextRequest) {
  const origin = publicOrigin(req)
  const fail = (reason: 'failed' | 'forbidden' | 'config') => {
    const response = NextResponse.redirect(`${origin}/admin/login?error=${reason}`)
    response.cookies.set(OAUTH_COOKIE, '', { path: CALLBACK_PATH, maxAge: 0 })
    return response
  }

  try {
    const credentials = googleCredentials()
    if (!credentials) return fail('config')

    const params = req.nextUrl.searchParams
    const saved = JSON.parse(req.cookies.get(OAUTH_COOKIE)?.value || 'null')
    const code = params.get('code')
    // Le « state » prouve que ce retour répond à une demande partie de ce navigateur.
    if (!code || !saved?.state || params.get('state') !== saved.state) return fail('failed')

    const exchange = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
        redirect_uri: `${origin}${CALLBACK_PATH}`,
        code_verifier: saved.verifier,
      }),
    })
    if (!exchange.ok) {
      console.error('[auth] Google a refusé l’échange du code', exchange.status)
      return fail('failed')
    }
    const { id_token } = (await exchange.json()) as { id_token?: string }
    const identity = id_token ? readIdentity(id_token, credentials.clientId, saved.nonce) : null
    if (!identity) return fail('forbidden')
    const { email } = identity

    const payload = await getPayload({ config })

    // Rechercher si l'utilisateur existe déjà dans Payload
    const existingUsers = await payload.find({
      collection: 'users',
      where: {
        email: {
          equals: email,
        },
      },
      overrideAccess: true,
    })

    let user = existingUsers.docs[0]

    if (!user) {
      // Créer l'utilisateur dans Payload CMS avec le rôle admin
      user = await payload.create({
        collection: 'users',
        overrideAccess: true,
        data: {
          email: email,
          name: identity.name || email.split('@')[0],
          role: 'admin',
          password: crypto.randomBytes(32).toString('hex') + 'Aa1!',
        },
      })
    }

    // Générer le JWT Payload CMS et le cookie de session payload-token
    const authConfig = payload.collections['users'].config.auth
    const tokenExpiration = authConfig.tokenExpiration || 7200

    const { token } = await jwtSign({
      fieldsToSign: {
        collection: 'users',
        email: user.email,
        id: user.id,
      },
      secret: payload.secret,
      tokenExpiration,
    })

    const cookie = generatePayloadCookie({
      collectionAuthConfig: authConfig,
      cookiePrefix: payload.config.cookiePrefix || 'payload',
      returnCookieAsObject: true,
      token: token!,
    })

    const response = NextResponse.redirect(`${origin}${safeRedirect(saved.redirect)}`)
    response.cookies.set(cookie.name, token!, {
      path: cookie.path || '/',
      httpOnly: true,
      secure: origin.startsWith('https://'),
      sameSite: 'lax',
      maxAge: tokenExpiration,
    })
    response.cookies.set(OAUTH_COOKIE, '', { path: CALLBACK_PATH, maxAge: 0 })
    return response
  } catch (error) {
    console.error('[auth] connexion Google impossible', error instanceof Error ? error.message : error)
    return fail('failed')
  }
}
