import React from 'react'
import Script from 'next/script'
import { fontClasses } from '@/components/site/fonts'
import { SiteFooter, SiteNav, siteStyles } from '@/components/site/SiteChrome'

/** Pages de l'équipe (connexion Google), hors du site public. */
export const metadata = {
  robots: { index: false, follow: false },
  title: 'merveilleUX — Des logiciels merveilleusement simples | Lyon, Paris',
  description: 'Studio produit à Lyon et Paris : création, amélioration et maintenance de logiciels sur mesure.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-theme="dark" className={fontClasses}>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" type="image/png" />
        {siteStyles.map((s) => (
          <link key={s} rel="stylesheet" href={`/home/css/${s}.css`} />
        ))}
      </head>
      <body>
        <Script src="/home/js/consent.js" strategy="beforeInteractive" />
        <SiteNav />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
