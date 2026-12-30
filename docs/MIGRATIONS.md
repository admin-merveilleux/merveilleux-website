# Changer la structure de la base (migrations)

À faire dès qu'on ajoute, renomme ou retire un champ, une collection ou un global Payload.
Les textes, les styles et les composants ne sont pas concernés.

1. Modifier la collection.
2. Créer la migration : `npm run payload -- migrate:create nom-du-changement`
3. Relire le fichier créé dans `src/migrations/` (attention aux `DROP` : ils effacent des données).
4. L'appliquer à la base de développement : `npm run payload -- migrate`
5. Commiter le changement **avec** les fichiers de `src/migrations/`.

En production, rien à lancer : le site applique les migrations manquantes à son démarrage.
La table `payload_migrations` garde la liste de celles déjà appliquées.

À savoir :

- La migration `…_depart` crée toute la structure sur une base vide et ne fait rien sur une base existante.
- Les bases existantes contiennent d'anciennes tables (études de cas, services, réglages de réservation)
  que la configuration ne connaît plus. Elles sont inutilisées.
- Sur les bases existantes, certaines contraintes des tables `article_ctas` portent d'autres noms que dans
  la migration de départ. Une migration qui touche ces tables doit être vérifiée avec soin.
