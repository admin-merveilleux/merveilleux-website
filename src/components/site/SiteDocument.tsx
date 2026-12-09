import React from 'react'
import Script from 'next/script'
import { fontClasses } from './fonts'
import { siteStyles } from './SiteChrome'

/** Squelette HTML commun aux pages du site, quelle que soit la langue. */
export function SiteDocument({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html lang={lang} data-theme="dark" className={fontClasses} suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" type="image/png" />
        {siteStyles.map((s) => (
          <link key={s} rel="stylesheet" href={`/home/css/${s}.css`} />
        ))}
      </head>
      <body>
        {/* Consentement et statistiques : chargé avant les scripts des pages, qui lisent window.mx. */}
        <Script src="/home/js/consent.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  )
}
