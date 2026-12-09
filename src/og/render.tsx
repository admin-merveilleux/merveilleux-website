import { readFileSync } from 'node:fs'
import path from 'node:path'
import React from 'react'

/**
 * Images de partage (Open Graph, 1200 × 630), d'après les maquettes Figma « og-medias » :
 * - A : l'accroche de l'accueil dans le cadre de sélection, avec les curseurs (image par défaut) ;
 * - C : rubrique, titre en deux lignes (la 2e en italique vert) et ligne du bas (une image par page).
 */
const C = { fond: '#000817', text: '#EDEFEE', brume: '#BBC0C1', lime: '#7FFF00', rose: '#E3007C' }
const SANS = 'Plus Jakarta Sans'
const SERIF = 'Instrument Serif'

const dir = path.join(process.cwd(), 'src/og/fonts')
const font = (f: string) => readFileSync(path.join(dir, f))
export const ogFonts = [
  { name: SANS, data: font('plus-jakarta-sans-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
  { name: SANS, data: font('plus-jakarta-sans-latin-600-normal.woff'), weight: 600 as const, style: 'normal' as const },
  { name: SANS, data: font('plus-jakarta-sans-latin-700-normal.woff'), weight: 700 as const, style: 'normal' as const },
  { name: SERIF, data: font('instrument-serif-latin-400-italic.woff'), weight: 400 as const, style: 'italic' as const },
]

const DOMAIN = 'merveilleux.design'

// Le logo officiel du site (public/home/assets/logo.svg, 325 × 41).
const LOGO = `data:image/svg+xml;base64,${readFileSync(path.join(process.cwd(), 'public/home/assets/logo.svg')).toString('base64')}`

function Logo({ size = 30 }: { size?: number }) {
  const h = Math.round(size * 1.05)
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={LOGO} alt="merveilleUX" width={Math.round((h * 325) / 41)} height={h} />
}

function Glow({ color, x, y, d, o }: { color: string; x: number; y: number; d: number; o: number }) {
  const rgb = color === C.lime ? '127,255,0' : '227,0,124'
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: d, height: d, display: 'flex',
        backgroundImage: `radial-gradient(circle closest-side, rgba(${rgb},${o}) 0%, rgba(${rgb},0) 100%)`,
      }}
    />
  )
}

function Foot({ left }: { left: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: SANS, fontSize: 24, letterSpacing: '-0.01em' }}>
      <span style={{ color: C.brume, fontWeight: 500 }}>{left}</span>
      <span style={{ color: C.text, fontWeight: 600 }}>{DOMAIN}</span>
    </div>
  )
}

/** Taille du titre pour que la plus longue des deux lignes tienne sur 1056 px. */
function titleSize(l1: string, l2: string) {
  const sans = 1040 / Math.max(1, l1.length * 0.47)
  const serif = 1040 / Math.max(1, l2.length * 0.37 * 1.12)
  return Math.round(Math.max(56, Math.min(96, sans, serif)))
}

export function CardC({ chip, title, title2, foot }: { chip: string; title: string; title2: string; foot: string }) {
  const size = titleSize(title, title2)
  return (
    <div style={{ width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px 54px', backgroundColor: C.fond, backgroundImage: 'radial-gradient(circle at 100% 100%, rgba(127,255,0,0.13) 0%, rgba(127,255,0,0) 45%)', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Logo />
        <div style={{ display: 'flex', padding: '12px 26px', borderRadius: 999, border: '1.5px solid rgba(237,239,238,0.25)', color: C.lime, fontFamily: SANS, fontWeight: 600, fontSize: 20 }}>{chip}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', width: 1056 }}>
        <div style={{ display: 'flex', fontFamily: SANS, fontWeight: 600, fontSize: size, lineHeight: 1.04, letterSpacing: '-0.04em', color: C.text, whiteSpace: 'nowrap' }}>{title}</div>
        <div style={{ display: 'flex', fontFamily: SERIF, fontStyle: 'italic', fontSize: Math.round(size * 1.12), lineHeight: 1.0, whiteSpace: 'nowrap', letterSpacing: '-0.01em', color: C.lime }}>{title2}</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ display: 'flex', height: 1.5, background: 'rgba(237,239,238,0.15)' }} />
        <Foot left={foot} />
      </div>
    </div>
  )
}

function Cursor({ name, rose, x, y, flip = false }: { name: string; rose: boolean; x: number; y: number; flip?: boolean }) {
  const fill = rose ? C.rose : C.lime
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', alignItems: flip ? 'flex-end' : 'flex-start' }}>
      <svg width="26" height="26" viewBox="0 0 24 24" style={flip ? { transform: 'scaleX(-1)' } : {}}>
        <path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill={fill} />
      </svg>
      <div style={{ display: 'flex', marginLeft: flip ? 0 : 22, marginRight: flip ? 22 : 0, marginTop: -2, padding: '7px 14px', borderRadius: 10, background: fill, color: rose ? C.text : C.fond, fontFamily: SANS, fontWeight: 600, fontSize: 20 }}>{name}</div>
    </div>
  )
}

/** Accroche de l'accueil : « ligne 1 » / « <serif>mot</serif> fin ». */
export function CardA({ line1, serif, rest, tagline }: { line1: string; serif: string; rest: string; tagline: string }) {
  const handle = (l: number, t: number) => (
    <div key={`${l}-${t}`} style={{ position: 'absolute', left: l - 6, top: t - 6, width: 12, height: 12, background: C.fond, border: `1.5px solid ${C.lime}`, display: 'flex' }} />
  )
  const [bx, by, bw, bh] = [52, 186, 1000, 232]
  return (
    <div style={{ width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '60px 72px 56px', backgroundColor: C.fond, backgroundImage: 'radial-gradient(circle at 92% 0%, rgba(127,255,0,0.14) 0%, rgba(127,255,0,0) 42%), radial-gradient(circle at 0% 100%, rgba(227,0,124,0.15) 0%, rgba(227,0,124,0) 40%)', position: 'relative' }}>
      <Logo size={32} />
      <div style={{ position: 'absolute', left: bx, top: by, width: bw, height: bh, border: `1.5px solid ${C.lime}`, display: 'flex' }} />
      {handle(bx, by)}
      {handle(bx + bw, by)}
      {handle(bx, by + bh)}
      {handle(bx + bw, by + bh)}
      <div style={{ position: 'absolute', left: 72, top: 196, display: 'flex', flexDirection: 'column', width: 1060 }}>
        <div style={{ display: 'flex', fontFamily: SANS, fontWeight: 600, fontSize: 88, lineHeight: 1.04, letterSpacing: '-0.04em', color: C.text }}>{line1}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', fontFamily: SANS, fontWeight: 600, fontSize: 88, lineHeight: 1.04, letterSpacing: '-0.04em', color: C.text }}>
          <span style={{ fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 99, letterSpacing: '-0.01em', color: C.lime }}>{serif}</span>
          <span style={{ whiteSpace: 'pre' }}>{rest}</span>
        </div>
      </div>
      <Cursor name="Célestin" rose x={70} y={430} />
      <Cursor name="Jessy" rose={false} x={980} y={146} flip />
      <Foot left={tagline} />
    </div>
  )
}
