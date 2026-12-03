import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google'

/**
 * Polices du site, téléchargées au build et servies par le site lui-même :
 * aucune requête vers Google pendant la visite, donc pas d'adresse IP envoyée à Google (RGPD).
 * Les variables --font-sans et --font-serif sont reprises par public/home/css/tokens.css.
 */
const sans = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'], variable: '--font-sans', display: 'swap' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' })

export const fontClasses = `${sans.variable} ${serif.variable}`
