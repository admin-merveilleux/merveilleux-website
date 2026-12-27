import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import crypto from 'crypto'
import { getPayload, jwtSign, generatePayloadCookie } from 'payload'
import config from '@payload-config'
import { auth } from '@/lib/auth'

export async function POST() {
  try {
    // L'identité vient uniquement de la session vérifiée par Neon Auth, jamais de la requête.
    // L'adresse doit être vérifiée : l'inscription par mot de passe ne prouve pas qu'on la possède.
    const { data: session } = await auth.getSession()
    const sessionUser = session?.user

    if (!sessionUser?.email || sessionUser.emailVerified !== true) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const name = sessionUser.name || undefined
    const normalizedEmail = sessionUser.email.toLowerCase().trim()

    // Restriction stricte au domaine de l'entreprise
    if (!normalizedEmail.endsWith('@merveilleux.design')) {
      return NextResponse.json(
        { error: 'Accès refusé : domaine non autorisé (@merveilleux.design requis)' },
        { status: 403 }
      )
    }

    const payload = await getPayload({ config })

    // 4. Rechercher si l'utilisateur existe déjà dans Payload
    const existingUsers = await payload.find({
      collection: 'users',
      where: {
        email: {
          equals: normalizedEmail,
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
          email: normalizedEmail,
          name: name || normalizedEmail.split('@')[0],
          role: 'admin',
          password: crypto.randomBytes(32).toString('hex') + 'Aa1!',
        },
      })
    }

    // 5. Générer le JWT Payload CMS et le cookie de session payload-token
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

    const cookiePrefix = payload.config.cookiePrefix || 'payload'
    const cookieData = generatePayloadCookie({
      collectionAuthConfig: authConfig,
      cookiePrefix,
      returnCookieAsObject: true,
      token: token!,
    })

    const cookieStore = await cookies()
    cookieStore.set(cookieData.name, cookieData.value || token!, {
      path: cookieData.path || '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: tokenExpiration,
    })

    // 6. Construire la réponse HTTP en attachant EXPLICITEMENT le cookie Set-Cookie
    const response = NextResponse.json({
      success: true,
      email: user.email,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    })

    response.cookies.set(cookieData.name, token!, {
      path: cookieData.path || '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: tokenExpiration,
    })

    return response
  } catch (error) {
    console.error('Erreur synchronisation auth Payload:', error)
    return NextResponse.json(
      { error: 'Erreur interne de synchronisation' },
      { status: 500 }
    )
  }
}
