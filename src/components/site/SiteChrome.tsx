import { readFileSync } from 'node:fs'
import path from 'node:path'

const read = (f: string) => readFileSync(path.join(process.cwd(), 'src/components/site', f), 'utf8')

export function SiteNav() {
  return <div dangerouslySetInnerHTML={{ __html: read('nav.html') }} />
}

export function SiteFooter() {
  return <div dangerouslySetInnerHTML={{ __html: read('footer.html') }} />
}

export const siteStyles = ['tokens', 'base', 'components', 'site', 'home-v2']
