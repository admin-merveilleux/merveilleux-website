import React from 'react'
import './blog.css'
import { SiteFooter, SiteNav, siteStyles } from '@/components/site/SiteChrome'

export const metadata = {
  title: 'merveilleUX — Des logiciels merveilleusement simples | Lyon, Paris',
  description: 'Studio produit à Lyon et Paris : création, amélioration et maintenance de logiciels sur mesure.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-theme="dark">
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
      <body>
        <SiteNav />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
