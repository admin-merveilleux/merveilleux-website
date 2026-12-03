import { readFileSync } from 'node:fs'
import path from 'node:path'
import Script from 'next/script'

const read = (f: string) => readFileSync(path.join(process.cwd(), 'src/components/site', f), 'utf8')

export function SiteNav() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: read('nav.html') }} />
      <Script src="/home/js/nav.js" strategy="afterInteractive" />
    </>
  )
}

export function SiteFooter() {
  return <div dangerouslySetInnerHTML={{ __html: read('footer.html') }} />
}

export const siteStyles = ['tokens', 'base', 'components', 'site', 'home-v2', 'pages']
