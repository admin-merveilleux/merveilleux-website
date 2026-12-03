import { NextResponse } from 'next/server'

import { UnknownHostError } from '@/lib/booking/hosts'
import { listAvailability } from '@/lib/booking/slots'
import { getBookingConfig } from '@/lib/booking/settings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const host = new URL(request.url).searchParams.get('host')
    const cfg = await getBookingConfig(host)
    const days = await listAvailability(cfg)
    return NextResponse.json(
      { timeZone: cfg.timeZone, slotMinutes: cfg.slotMinutes, days },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    if (error instanceof UnknownHostError) return NextResponse.json({ error: 'unknown_host' }, { status: 404 })
    console.error('[booking] disponibilités indisponibles', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
}
