import Script from 'next/script'
import { renderTemplate } from '@/i18n/copy'
import { defaultMarket, type MarketId } from '@/i18n/markets'

type ChromeProps = { market?: MarketId; page?: string }

export function SiteNav({ market = defaultMarket, page = 'home' }: ChromeProps) {
  return (
    <>
      {/* nav.js ajuste le sélecteur de langue avant l'hydratation : écart voulu entre serveur et client. */}
      <div className="site-nav-slot" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: renderTemplate('_nav', market, page) }} />
      <Script src="/home/js/nav.js" strategy="afterInteractive" />
    </>
  )
}

export function SiteFooter({ market = defaultMarket, page = 'home' }: ChromeProps) {
  return <div dangerouslySetInnerHTML={{ __html: renderTemplate('_footer', market, page) }} />
}

export const siteStyles = ['tokens', 'base', 'components', 'site', 'home-v2', 'pages']
