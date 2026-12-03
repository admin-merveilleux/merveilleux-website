# Contenu du site : gabarits et copy

Aucun texte n'est écrit en dur dans les pages. Chaque page est faite de deux morceaux :

| Fichier | Rôle | Qui le modifie |
|---|---|---|
| `templates/<page>.html` | La structure (sections, classes, images, liens), avec des `{{clés}}` à la place du texte | Le design / le dev |
| `copy/<langue>/<page>.json` | Le texte de la page, dans l'ordre de lecture | La copy |
| `copy/_markets/<marché>/<page>.json` | Facultatif : seulement les textes qui changent pour un pays (prix, TVA, CII, adresses…) | La copy |

`_nav` et `_footer` sont partagés par toutes les pages.

## Modifier un texte

Ouvrir `copy/fr/<page>.json`, changer la valeur, enregistrer. Les clés suivent la page de haut en bas
(`s1` = première section, `realisations` = section qui porte cet id, `h2`, `p_3` = troisième paragraphe…).

- Les balises de mise en forme font partie du texte : `<span class="serif">…</span>`, `<strong>`, `<br>`, `<a href="…">`.
- `&nbsp;` = espace insécable (avant `?`, `!`, `:` en français).
- Une clé qui finit par `@alt`, `@aria-label`… est un texte d'attribut (image, accessibilité) : texte brut, sans balise.
- `meta.title`, `meta.description` : balises SEO de la page. `meta.jsonLd` : données structurées.

## Liens

Toujours écrire l'adresse **française** (`/tarifs`, `/creer-un-logiciel/maintenance`), dans la copy comme dans les gabarits.
Sur un autre marché, le lien est converti automatiquement (`/tarifs` → `/en/pricing`) si la page existe dans cette langue.

## Langues et marchés

- Marchés : `src/i18n/markets.mjs` (aujourd'hui `fr-FR` à la racine, `en-FR` sous `/en`).
- Adresses de chaque page par langue : `src/i18n/routes.mjs`.
- Une page n'est publiée dans une langue que si `copy/<langue>/<page>.json` existe. Sinon elle répond 404.
- S'il manque une clé dans une traduction, le texte français s'affiche et un avertissement apparaît dans la console de développement.

Ajouter un pays (ex. Belgique) : une entrée dans `markets.mjs`, puis seulement les textes qui diffèrent dans `copy/_markets/fr-BE/`.
