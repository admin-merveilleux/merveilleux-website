# Mise en ligne du site 2027

Checklist de la bascule vers le nouveau site. État au 9 décembre 2026.

**Où on en est :** le nouveau site (Next.js + Payload) répond déjà sur `https://www.merveilleux.design`, et les 75 adresses de l'ancien sitemap y répondent toutes (directement ou par redirection permanente). `https://merveilleux.design` **sans www** redirige vers `www.` en permanent (308), vérifié le 10/12/2026.

Responsable : **J** = Jessy, **C** = Célestin.

---

## 1. Urgent : un seul site en ligne

- [x] **J** — (vérifié le 10/12/2026 : redirection permanente 308 en place) Rediriger `merveilleux.design/*` vers `https://www.merveilleux.design/*` en **301**, en gardant le chemin (`/agence` → `https://www.merveilleux.design/agence`). Tant que ce n'est pas fait, Google voit deux sites concurrents.
- [x] **J** — (vérifié le 10/12/2026 : `http://` → `https://` en 307 puis www en 308, deux sauts côté Vercel, acceptable) Vérifier que `http://` redirige aussi vers `https://www.` (une seule redirection, pas une chaîne).
- [ ] **J** — Une fois la redirection en place, arrêter l'ancien hébergement PHP (garder une sauvegarde).

Contrôle :

```bash
curl -sI https://merveilleux.design/agence | grep -i "^HTTP\|^location"
```

Attendu : `301` puis `location: https://www.merveilleux.design/agence`.

## 2. Code et déploiement

- [ ] **J** — Fusionner `develop` dans `main` : `develop` a plusieurs commits d'avance (SEO, images de partage, 404, blog bilingue). Confirmer quelle branche part en production.
- [ ] **J** — Variables d'environnement de production (les valeurs ne vont jamais dans le dépôt) :

| Variable | Rôle |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | **`https://www.merveilleux.design`** (avec www) : canonicals, sitemap, images de partage |
| `DATABASE_URI` / `DATABASE_URL` | base Neon (Francfort) |
| `PAYLOAD_SECRET` | admin Payload |
| `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` | connexion de l'équipe |
| `RESEND_API_KEY` | e-mails (voir [emails.md](emails.md)) |
| `EBOOK_NOTIFY_TO` | destinataire de l'alerte e-book (hello@ par défaut) |
| `GOOGLE_SERVICE_ACCOUNT_KEY`, `BOOKING_CALENDAR_OWNER` | réservations dans Google Agenda |
| `UPLOAD_DIR` | dossier des médias Payload sur le serveur |

- [ ] **J** — Connexion Google à l'admin : ajouter l'adresse de production dans les URL de redirection autorisées.
- [ ] **J** — Umami branché sur le domaine de production. Il compte les visites sans accord (sans cookie) : vérifier qu'il ne garde pas les adresses IP complètes et que la conservation est de 25 mois au plus (conditions de l'exemption CNIL).
- [ ] **J** — Photos définitives.

## 3. Tests en production

- [ ] **C** — Réserver un vrai rendez-vous (page `/contact`) : créneau, invitation Google Agenda, e-mails **P10** (confirmation) et **A10** (alerte équipe). Vérifier que **P20** (rappel la veille) est programmé.
- [ ] **C** — Demander l'e-book : e-mails **P30** et **A20**, le lien du PDF fonctionne.
- [ ] **C** — Faire la même chose sur une page anglaise (`/en/contact`).
- [ ] **C** — Coller quelques pages dans le [Post Inspector de LinkedIn](https://www.linkedin.com/post-inspector/) : image de partage, titre, description.
- [ ] **C** — Statistiques : sans rien accepter, la visite est comptée dans Umami (sans cookie) ; après « Accepter », les clics remontent aussi ; le lien « ne plus être compté » de la politique de confidentialité arrête tout.
- [ ] **C** — Ouvrir une adresse inconnue (`/test-404`, `/en/test-404`) : page 404 personnalisée, statut 404.
- [ ] **J** — Vérifier `https://www.merveilleux.design/robots.txt` et `/sitemap.xml` (environ 280 adresses).

## 4. Référencement (juste après la bascule)

- [ ] **C** — Google Search Console : propriété **Domaine** (`merveilleux.design`, vérification DNS), envoyer `https://www.merveilleux.design/sitemap.xml`.
- [ ] **C** — Pendant 2 à 3 semaines : surveiller les 404, les pages exclues et l'indexation des 60 articles anglais.
- [ ] **C** — Bing Webmaster Tools (import depuis Search Console en un clic), facultatif.

## 5. Sortie de HubSpot (24 €/mois)

Le nouveau site n'utilise plus HubSpot (réservation intégrée, bandeau cookies maison, pas de formulaire HubSpot). Avant de résilier :

- [ ] **C** — Remplacer partout l'ancien lien de rendez-vous `engage.merveilleux.design/meetings/clebehot` par `https://www.merveilleux.design/contact` : signatures e-mail, LinkedIn, fiche Google, modèles de devis.
- [ ] **C** — Exporter ce qu'il faut garder : contacts, deals, devis.
- [ ] **C** — Résilier ou passer en offre gratuite.

## 6. Après la bascule (sans urgence)

- [ ] Traduire en anglais les articles Geolid et ADEMOVA (le CII reste en français seulement).
- [ ] Renommer le slug accentué `…confidentialité…` (avec une redirection).
- [ ] Supprimer l'article de test `test-article-validation` (brouillon).
- [ ] E-mails anglais P21 puis P11 (voir [emails.md](emails.md)).

---

## Ce qui est déjà fait

- Redirections permanentes des anciennes adresses françaises et anglaises (`/services/…`, `/portfolio`, `/outils/…`, `/en/services/…`, `/en/tools/…`), avec ou sans `/fr`.
- `robots.txt` (admin, API, routes internes et PDF de l'e-book exclus) et `sitemap.xml` avec les liens entre langues.
- Canonical et hreflang sur toutes les pages, y compris les 7 versions par pays.
- Blog bilingue : 63 articles français et 60 anglais publiés, reliés entre eux ; liens internes des articles corrigés.
- Images de partage générées pour chaque page (`/og/…`).
- Page 404 en français et en anglais.
- E-mails Resend (rendez-vous, e-book).
- RGPD : bandeau cookies maison (site et blog). Visites comptées pour tous par Umami, sans cookie ; suivi des clics et mémoire de la rubrique seulement après accord.
