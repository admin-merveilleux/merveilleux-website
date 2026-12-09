# E-mails du site

Les e-mails partent par **Resend**, équipe **merveilleux**, depuis le domaine `merveilleux.design` (région UE, Irlande).
Les templates vivent dans Resend. Le code les appelle par leur alias, avec des variables (voir `src/lib/resend.ts`).

Le suivi des ouvertures et des clics est **désactivé** sur le domaine, et doit le rester : la CNIL demande un consentement pour ces pixels.

## Convention de nommage

| Préfixe | Destinataire | Ton |
|---|---|---|
| `PXX` | prospect (visiteur du site) | vouvoiement |
| `AXX` | équipe (admin) | tutoiement |
| `CXX` | client de l'espace Partners | vouvoiement |

Numérotation par dizaines (P10, P20…). Alias en anglais et en kebab-case, variables en snake_case.

## Templates utilisés par le site

| Template | Alias | Quand | Code |
|---|---|---|---|
| P10 — Rendez-vous confirmé | `prospect-booking-confirmed` | à la réservation | `src/lib/booking/mail.ts` |
| P20 — Rappel la veille | `prospect-booking-reminder` | programmé 24 h avant, seulement si le rendez-vous est dans plus de 30 h | `src/lib/booking/mail.ts` |
| A10 — Nouveau rendez-vous (admin) | `admin-booking-new` | à la réservation, à l'associé | `src/lib/booking/mail.ts` |
| P30 — E-book couleurs | `prospect-ebook-colors` | à la demande d'e-book | `src/app/api/ebook/route.ts` |
| A20 — Nouveau téléchargement e-book (admin) | `admin-ebook-download` | à la demande d'e-book, à `EBOOK_NOTIFY_TO` (hello@ par défaut) | `src/app/api/ebook/route.ts` |

L'invitation Google Agenda part en plus à chaque réservation. Sa description s'adresse au prospect (en français ou en anglais selon la page).

## Variables d'environnement

- `RESEND_API_KEY` : clé d'envoi (« Sending access ») limitée à `merveilleux.design`. Sans elle, aucun e-mail Resend ne part : l'associé est prévenu par Gmail, le formulaire e-book renvoie une erreur.
- `NEXT_PUBLIC_SITE_URL` : sert à construire le lien de téléchargement de l'e-book dans P30.
- `EBOOK_NOTIFY_TO` : facultatif, destinataire d'A20.

## Décisions

### Pas d'e-mails prospect en anglais (décidé le 9 décembre 2026)

- **Rendez-vous :** une réservation faite depuis une page en anglais ne reçoit **ni P10 ni P20**, seulement l'invitation Google (description en anglais). Le code filtre sur la langue de la page (`lang`).
- **E-book :** P30 part **en français** pour tout le monde. La page anglaise et son message de confirmation préviennent que l'e-mail et l'e-book sont en français.
- **Pourquoi :** peu de réservations anglophones pour l'instant. L'invitation Google couvre l'essentiel.
- **À reprendre quand** les marchés anglophones (en, en-US, en-CA) amènent de vraies réservations. Dans l'ordre :
  1. **P21** — rappel la veille en anglais : c'est lui qui réduit les rendez-vous manqués ;
  2. **P11** — confirmation en anglais, pour l'image de marque (l'invitation Google fait déjà office de confirmation).

  Il suffira de choisir l'alias selon `lang` dans `sendBookingMails`.

### Lien de téléchargement plutôt que pièce jointe

Le PDF de l'e-book fait 8,8 Mo (environ 12 Mo une fois joint) : trop lourd pour beaucoup de messageries d'entreprise, et risqué pour la délivrabilité. P30 contient un lien vers `/downloads/e-book-color-system-merveilleux.pdf`. Pour mettre l'e-book à jour, remplacer le fichier **en gardant le même nom**.

### Contacts e-book

Rien n'est stocké sur le site : le contact arrive dans hello@ via A20. **Ne recontacter que les personnes qui ont coché la case** (« Recontact : oui ») : c'est la seule base légale pour les prospecter.

## Limites connues

- Si un rendez-vous est déplacé ou annulé dans Google Agenda, le rappel P20 déjà programmé part quand même. L'annuler à la main dans Resend (onglet Emails, statut « Scheduled »).
