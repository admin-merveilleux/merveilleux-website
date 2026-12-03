import { NextResponse, type NextRequest } from 'next/server'

/**
 * Pays du visiteur, pour le bandeau « Vous êtes en Belgique ? » (public/home/js/nav.js).
 * Le pays vient d'un en-tête posé devant le site, d'après l'adresse IP. On lit le premier présent :
 *   - Vercel : x-vercel-ip-country / x-vercel-ip-country-region (rien à faire) ;
 *   - Cloudflare devant un VPS : cf-ipcountry (toujours), cf-region-code (règle « Add visitor location headers ») ;
 *   - nginx ou Caddy avec une base GeoIP (MaxMind GeoLite2) : x-country-code / x-region-code, à poser soi-même.
 * Sans aucun en-tête, le pays reste vide et le bandeau ne s'affiche pas : le site marche normalement.
 * En local, ?country=BE&region=QC permet de tester (hors production).
 */
const first = (req: NextRequest, names: string[]) => {
  for (const n of names) {
    const v = req.headers.get(n)
    // Cloudflare renvoie XX (inconnu) ou T1 (Tor) : ce ne sont pas des pays.
    if (v && !['XX', 'T1'].includes(v.toUpperCase())) return v
  }
  return ''
}

export function GET(req: NextRequest) {
  const dev = process.env.NODE_ENV !== 'production'
  const q = req.nextUrl.searchParams
  const country = (dev && q.get('country')) || first(req, ['x-vercel-ip-country', 'cf-ipcountry', 'x-country-code'])
  const region = (dev && q.get('region')) || first(req, ['x-vercel-ip-country-region', 'cf-region-code', 'x-region-code'])
  return NextResponse.json({ country: country.toUpperCase(), region: region.toUpperCase() }, { headers: { 'Cache-Control': 'private, no-store' } })
}
