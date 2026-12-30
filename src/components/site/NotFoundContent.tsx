import React from 'react'

/**
 * Page 404, en français et en anglais. Le bon bloc est choisi d'après l'adresse demandée
 * (/en, /en-us, /en-ca, /en-ch → anglais), avant l'affichage, par le petit script en tête.
 * Version provisoire : à peaufiner (illustration, ton, liens).
 */
const pick = `(function(){var en=/^\\/en(-[a-z]{2})?(\\/|$)/.test(location.pathname);document.documentElement.lang=en?'en':'fr';document.documentElement.dataset.nf=en?'en':'fr';var m=location.pathname.match(/^\\/(fr-be|fr-ch|fr-ca|en-us|en-ca|en-ch)(\\/|$)/);if(m){var P='/'+m[1];document.addEventListener('DOMContentLoaded',function(){if(m[1]==='fr-ca')document.querySelectorAll('.nf-fr a[data-ca]').forEach(function(a){a.textContent=a.getAttribute('data-ca')});document.querySelectorAll('.nf-'+(en?'en':'fr')+' a[data-p]').forEach(function(a){var h=a.getAttribute('href');a.setAttribute('href',en?h.replace(/^\\/en/,P):(h==='/'?P:P+h))})})}if(en){var T='Page not found | merveilleUX',t=function(){if(document.title!==T)document.title=T};t();new MutationObserver(t).observe(document.head,{subtree:true,childList:true,characterData:true});}})();`

const css = `
.nf{min-height:100vh;display:grid;place-items:center;padding:48px 24px;text-align:center}
.nf-in{max-width:620px;display:flex;flex-direction:column;align-items:center;gap:20px}
.nf-logo{display:inline-flex}
.nf-logo img{height:24px;width:auto;display:block}
.nf-code{font-size:clamp(96px,18vw,180px);line-height:.9;font-weight:600;letter-spacing:-.06em;color:var(--text)}
.nf-code .serif{color:var(--highlight)}
.nf h1{font-size:clamp(28px,4vw,40px);line-height:1.1;letter-spacing:-.03em;font-weight:600}
.nf p{color:var(--text-2);font-size:17px}
.nf-actions{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:8px}
.nf-links{display:flex;gap:18px;flex-wrap:wrap;justify-content:center;font-size:14px}
.nf-links a{color:var(--text-2)}
html[data-nf="en"] .nf-fr,html:not([data-nf="en"]) .nf-en{display:none}
`

function Block({ lang }: { lang: 'fr' | 'en' }) {
  const fr = lang === 'fr'
  const p = fr ? '' : '/en'
  return (
    <div className={`nf-in nf-${lang}`} lang={lang}>
      <a data-p className="nf-logo" href={fr ? '/' : '/en'}>
        <img src="/home/assets/logo.svg" alt="merveilleUX" width="190" height="24" />
      </a>
      <div className="nf-code" aria-hidden="true">
        4<span className="serif">0</span>4
      </div>
      <h1>{fr ? 'Cette page n’existe pas (ou plus).' : 'This page doesn’t exist (anymore).'}</h1>
      <p>
        {fr
          ? 'Le lien est peut-être ancien, ou l’adresse contient une faute de frappe. Pas de panique : tout le reste est bien là.'
          : 'The link may be old, or the address may contain a typo. No worries: everything else is still here.'}
      </p>
      <div className="nf-actions">
        <a data-p className="btn btn--glass" href={`${p}/contact`}>
          {fr ? 'Réserver mes 30 minutes' : 'Book my 30 minutes'}
        </a>
        <a data-p className="btn btn--primary" href={fr ? '/' : '/en'}>
          {fr ? 'Retour à l’accueil' : 'Back to home'}
        </a>
      </div>
      <nav className="nf-links" aria-label={fr ? 'Pages utiles' : 'Useful pages'}>
        <a data-p href={fr ? '/creer-un-logiciel' : '/en/build-software'}>{fr ? 'Créer un logiciel' : 'Build software'}</a>
        <a data-p href={fr ? '/ameliorer-un-produit' : '/en/improve-a-product'}>{fr ? 'Améliorer un produit' : 'Improve a product'}</a>
        <a data-p href={fr ? '/realisations' : '/en/work'}>{fr ? 'Réalisations' : 'Work'}</a>
        <a data-p href={fr ? '/tarifs' : '/en/pricing'}>{fr ? 'Tarifs' : 'Pricing'}</a>
        <a href={fr ? '/fr/blog' : '/en/blog'} data-ca={fr ? 'Blogue' : undefined}>Blog</a>
      </nav>
    </div>
  )
}

export function NotFoundContent() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: pick }} />
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main className="nf">
        <Block lang="fr" />
        <Block lang="en" />
      </main>
    </>
  )
}
