import React from 'react'
import Script from 'next/script'
import { notFound } from 'next/navigation'
import { fontClasses } from '@/components/site/fonts'
import '../blog.css'
import { SiteFooter, SiteNav, siteStyles } from '@/components/site/SiteChrome'

/** Blog : la langue de l'URL (/fr ou /en) fixe la langue de la page, du menu et du pied de page. */
export const metadata = {
  title: 'merveilleUX — Des logiciels merveilleusement simples | Lyon, Paris',
  description: 'Studio produit à Lyon et Paris : création, amélioration et maintenance de logiciels sur mesure.',
}

export function generateStaticParams() {
  return [{ locale: 'fr' }, { locale: 'en' }]
}

// Le sélecteur de langue du menu suit les balises hreflang de la page (ex. l'article dans l'autre langue).
// Recalculé à chaque changement de page sans rechargement (navigation Next) et juste avant le clic.
// Sans version dans l'autre langue : le blog de cette langue. Pour la langue affichée : la page elle-même.
const langLinks = `(function(){
var SEL='.nav-lang a[data-market],.lang-switch-menu a[data-market]';
function alt(h){return h?document.querySelector('link[rel="alternate"][hreflang="'+h+'"]'):null}
function sync(){
  var cur=document.documentElement.lang;
  document.querySelectorAll(SEL).forEach(function(a){
    var lang=a.getAttribute('lang')||'';
    var l=alt(a.getAttribute('hreflang'))||alt(lang);
    if(l){a.setAttribute('href',new URL(l.href).pathname);return}
    a.setAttribute('href',lang===cur?location.pathname:(lang==='en'?'/en/blog':'/fr/blog'));
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync);else sync();
new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true});
['pointerdown','focusin','keydown'].forEach(function(t){document.addEventListener(t,function(e){if(e.target.closest&&e.target.closest(SEL))sync()},true)});
})()`

export default async function BlogLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (locale !== 'fr' && locale !== 'en') notFound()
  const en = locale === 'en'
  const market = en ? 'en' : 'fr-FR'
  return (
    <html lang={en ? 'en' : 'fr'} data-theme="dark" className={fontClasses}>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" type="image/png" />
        {siteStyles.map((s) => (
          <link key={s} rel="stylesheet" href={`/home/css/${s}.css`} />
        ))}
      </head>
      <body>
        <Script src="/home/js/consent.js" strategy="beforeInteractive" />
        <SiteNav market={market} />
        <main>{children}</main>
        <SiteFooter market={market} />
        <script dangerouslySetInnerHTML={{ __html: langLinks }} />
      </body>
    </html>
  )
}
