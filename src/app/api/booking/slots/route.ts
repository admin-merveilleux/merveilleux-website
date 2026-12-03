import { NextResponse } from 'next/server'

import { listAvailability } from '@/lib/booking/slots'
import { getBookingConfig } from '@/lib/booking/settings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const cfg = await getBookingConfig()
    const days = await listAvailability(cfg)
    return NextResponse.json(
      { timeZone: cfg.timeZone, slotMinutes: cfg.slotMinutes, days },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    console.error('[booking] disponibilités indisponibles', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'unavailable' }, { status: 503 })
  }
}
