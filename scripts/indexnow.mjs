#!/usr/bin/env node
/**
 * Prévient Bing (et les autres moteurs IndexNow : Yandex, Seznam, Naver…) que des pages ont changé.
 * Bing compte double pour nous : la recherche de ChatGPT s'appuie en grande partie sur son index.
 *
 *   npm run indexnow                                    toutes les adresses du sitemap en ligne
 *   npm run indexnow -- /tarifs /en/pricing             seulement ces pages (chemin ou adresse complète)
 *
 * À lancer après une mise en ligne qui change des pages. Ne pas renvoyer tout le sitemap à chaque fois :
 * IndexNow sert à signaler ce qui a changé.
 * La clé n'est pas un secret : elle doit être publiée, ici dans public/<clé>.txt.
 */
const SITE = 'https://www.merveilleux.design'
const KEY = 'f554d75515a4756b3fb302b258243ca9'

async function sitemapUrls() {
  const res = await fetch(`${SITE}/sitemap.xml`)
  if (!res.ok) throw new Error(`sitemap.xml : HTTP ${res.status}`)
  const xml = await res.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
}

const args = process.argv.slice(2)
const urls = args.length ? args.map((a) => (a.startsWith('http') ? a : SITE + (a.startsWith('/') ? a : '/' + a))) : await sitemapUrls()
const list = [...new Set(urls)].filter((u) => u.startsWith(SITE))
if (!list.length) {
  console.error('Aucune adresse à envoyer.')
  process.exit(1)
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: list }),
})
// 200 : reçu · 202 : reçu, clé en cours de vérification · 403 : clé introuvable · 422 : adresses hors du site · 429 : trop d'envois
console.log(`IndexNow : ${list.length} adresse(s) envoyée(s), réponse ${res.status} ${res.statusText}`)
if (res.status >= 300) {
  console.error(await res.text())
  process.exit(1)
}
