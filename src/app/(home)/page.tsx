import { readFileSync } from 'node:fs'
import path from 'node:path'
import Script from 'next/script'
import { SiteFooter, SiteNav } from '@/components/site/SiteChrome'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  const main = readFileSync(path.join(process.cwd(), 'src/app/(home)/home-main.html'), 'utf8')
  return (
    <>
      <SiteNav />
      <div dangerouslySetInnerHTML={{ __html: main }} />
      <SiteFooter />
      <Script src="/home/js/home.js" strategy="afterInteractive" />
    </>
  )
}
