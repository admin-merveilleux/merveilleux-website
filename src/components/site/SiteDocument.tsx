import React from 'react'
import { siteStyles } from './SiteChrome'

/** Squelette HTML commun aux pages du site, quelle que soit la langue. */
export function SiteDocument({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html lang={lang} data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {siteStyles.map((s) => (
          <link key={s} rel="stylesheet" href={`/home/css/${s}.css`} />
        ))}
      </head>
      <body>{children}</body>
    </html>
  )
}
