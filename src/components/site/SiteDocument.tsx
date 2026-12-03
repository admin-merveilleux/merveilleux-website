import React from 'react'
import { fontClasses } from './fonts'
import { siteStyles } from './SiteChrome'

/** Squelette HTML commun aux pages du site, quelle que soit la langue. */
export function SiteDocument({ lang, children }: { lang: string; children: React.ReactNode }) {
  return (
    <html lang={lang} data-theme="dark" className={fontClasses}>
      <head>
        {siteStyles.map((s) => (
          <link key={s} rel="stylesheet" href={`/home/css/${s}.css`} />
        ))}
      </head>
      <body>{children}</body>
    </html>
  )
}
