import React from 'react'

export const metadata = {
  title: 'merveilleUX — Des logiciels merveilleusement simples | Lyon, Paris',
  description:
    'Studio produit à Lyon et Paris : création, amélioration et maintenance de logiciels sur mesure. En direct avec les deux associés.',
}

const styles = ['tokens', 'base', 'components', 'site', 'home-v2', 'pages']

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {styles.map((s) => (
          <link key={s} rel="stylesheet" href={`/home/css/${s}.css`} />
        ))}
      </head>
      <body>{children}</body>
    </html>
  )
}
