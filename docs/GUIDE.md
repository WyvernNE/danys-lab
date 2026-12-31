# Guide de Dany's Lab

Mode d'emploi détaillé du site. Le résumé est dans le [README](../README.md).

## Commandes

```bash
pnpm install   # installer les dépendances (une seule fois)
pnpm dev       # serveur local (français) : http://localhost:4321/danys-lab/
pnpm dev:en    # serveur local en anglais : http://localhost:4321/danys-lab/en/
pnpm build     # construit toutes les langues dans dist/
pnpm preview   # sert dist/ (toutes les langues, sélecteur compris)
pnpm translate # traduit avec Claude ce qui a changé (voir « Langues »)
pnpm images    # régénère les illustrations (scripts/generate-images.mjs)
pnpm recipes   # convertit les recettes Cooklang sans lancer le site
pnpm format    # remet le code en forme (Prettier) ; la CI vérifie avec pnpm format:check
```

## Routine de travail

```
dev  ──(je teste)──>  pull request dev → main  ──(je fusionne)──>  main = site en ligne
```

1. Travailler sur `dev` : `git checkout dev && git pull`.
2. Vérifier en local : `pnpm dev` (rapide) ou `pnpm build && pnpm preview` (version finale).
3. `git push` : GitHub vérifie automatiquement le build (onglet **Actions**, workflow « Vérifier le site »).
4. Quand c'est prêt : ouvrir une pull request **dev → main** sur GitHub, relire, fusionner.
5. La fusion dans `main` publie le site (`.github/workflows/deploy.yml`).

Après une fusion, remettre `dev` à jour : `git checkout dev && git pull origin main && git push`.

## Où modifier quoi

| Dossier                                                    | Contenu                                                                                         |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `shirones/config/`                                         | réglages du site : titre, couleur, menu (`navBarConfig.ts`), barre latérale, profil…            |
| `shirones/config/i18nConfig.ts`                            | traduction française de l'interface                                                             |
| `shirones/config/data/`                                    | données des pages : projets, compétences, timeline…                                             |
| `shirones/recipes/fr/*.cook`                               | **recettes en Cooklang** (+ image du même nom, ex. `espresso.webp`)                             |
| `shirones/content/fr/posts/`                               | articles du blog (Markdown)                                                                     |
| `shirones/content/fr/series/`                              | séries d'articles (ex. `labo-cafe.md`)                                                          |
| `shirones/content/fr/spec/about.md`                        | page « À propos »                                                                               |
| `shirones/i18n/`                                           | langues du site, textes traduits (`messages/`), suivi des traductions                           |
| `shirones/content/<langue>/`, `shirones/recipes/<langue>/` | traductions (générées par l'IA, relues par toi)                                                 |
| `public/`                                                  | logo, favicons, image de partage (`images/og.jpg`), couvertures de projets (`images/projects/`) |
| `shirones/assets/`                                         | avatar et bannière (optimisés automatiquement)                                                  |
| `shirones/content/fr/posts/<article>/cover.webp`           | couverture d'un article (champ `image: ./cover.webp`)                                           |
| `scripts/generate-images.mjs`                              | dessine toutes ces illustrations ; modifie-le puis lance `pnpm images`                          |
| `src/components/`, `src/layouts/`                          | remplacer un composant du thème (même chemin que dans le thème)                                 |

Les articles de démonstration du thème restent consultables dans
`node_modules/shirones/template/` après un `pnpm install`.

## Les 3 piliers (des tags)

Tout le site est un blog. Chaque article porte au moins un **tag de pilier**, en premier :
**Food**, **Berne** ou **Tech** (en anglais : Food, Bern, Tech), puis 1 ou 2 tags de
sujet au maximum, par exemple `tags: [Food, Matcha]`. Un article peut appartenir à deux
piliers. Le menu et les tuiles de l'accueil mènent aux archives filtrées par ce tag.
Les recettes reçoivent le tag Food automatiquement.

L'accueil affiche, dans l'ordre : ta fiche de personnage (niveau, pas, radar), le test en
cours, les tuiles des piliers et les 3 derniers articles. Le journal en pixels (1 case =
1 jour) est sur la page Statut. Noms, icônes et textes des piliers : `shirones/labConfig.ts` et
`lab.pillars` dans `shirones/i18n/messages/`.

## Écrire un test (recette, lieu, outil ou quête)

Chaque article (ou recette) peut devenir un test numéroté : ajoute ce bloc
dans son en-tête. Le site affiche alors l'en-tête « Recette #… » (ou Lieu, Outil, Quête, selon le tag) et le verdict avec
l'Indice confort, et l'ajoute au [tableau de bord](https://wyvernne.github.io/danys-lab/dashboard/).

```yaml
tags: [Food, Cold brew] # le pilier en premier
experience:
  number: 3
  result: approved # approved ou failed ; sans result, le test est « en cours »
  hypothesis: "Un cold brew de 12 h est plus doux qu'un espresso allongé."
  variable: "Le temps d'infusion"
  duration: "2 semaines"
  criteria: # notes sur 10
    - { name: Goût, score: 8 }
    - { name: Effort, score: 9 }
    - { name: Prix, score: 7 }
  # score: 8.2             # facultatif : sinon, moyenne des critères
  keep: "L'infusion de 12 h"
  drop: "Le café moulu trop fin"
  next: "#004 : la même chose avec du thé"
stats: { artisanat: 1, aisance: 1 } # facultatif, 3 points au maximum ; sinon calculé avec les tags
sponsor: "Nom du partenaire" # seulement pour un contenu sponsorisé
conceptual: true # seulement pour une étude de cas non commandée
```

Les liens Luma, Instagram, YouTube et l'email de contact se règlent dans
`shirones/labConfig.ts`.

Les tags donnent les caractéristiques, +1 chacun et 3 au maximum :

| Tag       | Caractéristique |
| --------- | --------------- |
| Sport     | Force           |
| Food      | Artisanat       |
| Berne     | Exploration     |
| Tech      | Compétences     |
| Rencontre | Aisance         |

Un article sans tag Food, Berne ou Tech devient une quête annexe ; il gagne quand même les
points de Sport et Rencontre. Le champ `stats` remplace ce calcul si besoin.

## Un format par pilier

| Pilier    | Format                                                                               | Comment                                       |
| --------- | ------------------------------------------------------------------------------------ | --------------------------------------------- |
| **Food**  | livre de recettes : le lecteur choisit le nombre de personnes, les quantités suivent | recette Cooklang (ci-dessous) avec `servings` |
| **Berne** | blog classique + carnet d'adresses Google Maps en fin d'article                      | champ `places`                                |
| **Tech**  | présentation d'outil (fiche outil en tête) ou réflexion (article classique)          | champ `tool`, ou rien                         |

Berne : pour chaque lieu, colle le lien du bouton **Partager** de Google Maps.
L'adresse sert à la petite carte, qui ne se charge qu'au clic (pas de cookies Google avant).

```yaml
tags: [Berne]
places:
  - name: Zytglogge
    maps: https://maps.app.goo.gl/…
    address: Bim Zytglogge 1, 3011 Bern
    note: Le point de rendez-vous de toute la vieille ville.
```

Tech, présentation d'un outil (tous les champs sauf `name` sont facultatifs) :

```yaml
tags: [Tech, Outils]
tool:
  name: Obsidian
  url: https://obsidian.md
  kind: Notes en Markdown
  price: Gratuit (synchro 4 $/mois)
  platforms: Mac, Windows, iOS, Android
  pros: [Fichiers locaux, Plugins]
  cons: [Synchro payante]
  alternatives: [Notion, Logseq]
  verdict: Mon deuxième cerveau, hors ligne.
```

Modèles en brouillon : `posts/modele-berne/` et `posts/modele-tech/`.

## Écrire une recette (Cooklang)

Crée `shirones/recipes/fr/ma-recette.cook` :

```cook
---
title: Cappuccino
published: 2026-10-05
description: Espresso et lait microbullé.
tags: [Café, Recette]   # le tag Food est ajouté tout seul
servings: 1
time: 5 min
difficulty: facile
seriesOrder: 3
---

> Une intro facultative (les lignes « > » sont des notes).

Extraire @café moulu{18%g} dans la #machine à espresso{} pendant ~{28%s}.

Mousser @lait{120%ml} jusqu'à 60 °C.
```

- `servings` : nombre de personnes de base. Sur le site, un sélecteur « Pour − 2 + personnes »
  recalcule toutes les quantités (liste et étapes).
- `@ingrédient{=quantité%unité}` (avec `=`) : quantité fixe, qui ne suit pas les portions
  (une pincée de sel, un œuf pour la dorure…).
- `@ingrédient{quantité%unité}`, `#ustensile{}`, `~{durée%unité}` (unités de temps : `s`, `min`, `h`).
- `== Section ==` pour découper les étapes.
- Couverture : une image `ma-recette.webp` à côté du fichier, ou le champ `image`.
- Par défaut, la recette reçoit le tag Food et rejoint la série « Food lab ».
- Valeurs nutritionnelles : encadré « Valeurs nutritionnelles » sous les ingrédients
  (par portion + total qui suit le sélecteur de portions), voir ci-dessous.

À chaque `pnpm dev` ou `pnpm build`, les recettes sont converties en articles dans
`shirones/content/<langue>/posts/recettes/` (dossier généré, ignoré par Git : on ne le
modifie pas à la main). Le convertisseur est dans `integrations/cooklang.mjs`.

### Valeurs nutritionnelles

Le Système calcule l'encadré tout seul à partir des quantités de la recette et de la
**Base de données suisse des valeurs nutritives** (OSAV, [naehrwertdaten.ch](https://naehrwertdaten.ch),
réutilisation libre à condition de citer la source : c'est fait sous l'encadré).

- `shirones/nutrition/ingredients.yml` relie chaque ingrédient (tous ses noms, toutes langues)
  à un aliment de la base par son numéro. Modifiable dans Pages CMS (« Aliments »).
  Options : `factor`, `piece` (poids d'une pièce, pour `@œuf{2}`), `density`, `ignore`.
- Unités converties en grammes : g, kg, mg, ml, cl, dl, l, c. à café / tsp, c. à soupe / tbsp,
  pincée / pinch (les volumes avec la densité de la base).
- Un ingrédient sans correspondance (ou sans quantité convertible) n'est pas compté : il est
  listé sous l'encadré et signalé au build (`[nutrition] … : non comptés`).
- `shirones/nutrition/base-suisse.json` : la base (version 7.1). Pour la mettre à jour :
  `pnpm nutrition-db` (ou `pnpm nutrition-db fr.xlsx en.xlsx` avec les fichiers téléchargés
  sur naehrwertdaten.ch/fr/downloads/).

Pour remplacer le calcul, un bloc `nutrition` dans l'en-tête, **par portion**, au même format
que CookCLI (0.44+). `nutrition: false` masque l'encadré.

```yaml
nutrition:
  calories: 539 # kcal (ou « 2250 kJ », converti)
  fat: 18 # g ; sous-ligne : saturated-fat
  carbohydrates: 32 # g ; sous-ligne : sugars
  fiber: 4 # g
  protein: 54 # g
  salt: 1.2 # g (« 400 mg » est converti)
```

## Langues

Le site existe en **français** (à la racine) et en **anglais** (`/danys-lab/en/`), avec un
sélecteur de langue dans le menu. Tu n'écris qu'en français : le reste est traduit par
l'IA et attend ta validation.

```
tu écris en FR sur dev ─▶ GitHub traduit avec Claude ─▶ PR « Traductions IA à valider » (→ dev)
                                                         │ tu relis / corriges, puis fusionnes
                                                         ▼
                                     dev ─▶ PR dev → main ─▶ site en ligne
```

- **Ce qui est traduit** : articles, séries, page À propos (`shirones/content/fr/`),
  recettes (`shirones/recipes/fr/`) et textes du site (`shirones/i18n/messages/fr.json` :
  sous-titre, bio, menu, projets…). Seul ce qui a changé est retraduit
  (`shirones/i18n/translations.lock.json`).
- **Contrôles automatiques** : quantités et minuteurs des recettes identiques, champs
  techniques (dates, images, séries) inchangés, structure Markdown/JSON préservée,
  et le site doit se construire. Une traduction qui échoue est signalée dans la PR.
- **Valider** = fusionner la PR de traductions (tu peux corriger avant, dans la PR ou dans
  Pages CMS sur la branche `i18n/traductions`). **Refuser** = fermer la PR et supprimer la branche.
- **Mise en route (une fois)** : ajoute le secret `ANTHROPIC_API_KEY` (Settings → Secrets and
  variables → Actions) et coche _Allow GitHub Actions to create and approve pull requests_
  (Settings → Actions → General).
- **En local** : `ANTHROPIC_API_KEY=… pnpm translate` (ou `--dry-run` pour voir ce qui serait traduit).
  Si tu traduis toi-même un texte français modifié : `pnpm translate --accept`
  (sinon l'IA le retraduira).

### Ajouter une langue

1. Ajoute-la dans `shirones/i18n/locales.mjs` (code, nom, drapeau, langue du thème).
2. Ajoute sa ligne d'import dans `shirones/i18n/messages.mjs`.
3. Pousse sur `dev` : l'IA traduit tout le site dans une PR à valider.

Si le thème ne connaît pas la langue (l'allemand par exemple), l'IA traduit aussi ses
boutons et libellés.

## Éditer depuis le navigateur (Pages CMS)

1. Va sur <https://app.pagescms.org> et connecte-toi avec GitHub.
2. Autorise l'accès au dépôt `danys-lab`.
3. Les sections **Recettes**, **Articles** et **Page À propos** (en français) apparaissent,
   ainsi que **Recettes (EN)** et **Articles (EN)** pour relire les traductions
   (config : `.pages.yml`).

Pages CMS permet de choisir la branche (sélecteur en haut de l'écran) : choisis **`dev`**
pour préparer du contenu sans le publier, puis publie-le avec la pull request dev → main.
Sur `main`, chaque enregistrement est publié directement.
Les images envoyées vont dans `shirones/assets/uploads/`.

## Mettre à jour le thème

```bash
pnpm update shirones
npx shirones init            # signale les écarts avec le modèle, ne modifie rien
```
