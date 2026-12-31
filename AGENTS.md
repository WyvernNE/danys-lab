# Instructions pour les agents — Dany's Lab

Site personnel de Dany (portfolio, blog, recettes de café en Cooklang), construit avec
Astro et le thème **Shirone** installé en paquet npm (`shirones`). Le code du thème vit
dans `node_modules/shirones` : on ne le modifie pas, on le configure.

## Branches et routine (à respecter)

- **Toujours travailler sur `dev`** (ou une branche partant de `dev`), jamais directement sur `main`.
- `main` = site en ligne : chaque push sur `main` déploie sur GitHub Pages.
- Pour publier : ouvrir une pull request **`dev` → `main`**. Dany la relit et la fusionne lui-même.
- Avant de pousser : `pnpm format`, puis `pnpm build` et `pnpm astro check` doivent passer (0 erreur).
  Prettier ne touche pas au contenu (`shirones/content/`, `recipes/`, `i18n/`) : voir `.prettierignore`.
  Le workflow `.github/workflows/check.yml` refait ces vérifications sur `dev` et sur les PR.
- Si `dev` est en retard sur `main` (par ex. après des commits faits depuis Pages CMS),
  fusionner `main` dans `dev` avant de commencer.
- Commits au format `type(portée): sujet` (`feat`, `fix`, `docs`, `chore`…), en français.

## Où se trouve quoi

- `shirones/config/` : configuration du thème (site, menu, profil, i18n française…).
- `shirones/recipes/<code>/*.cook` : recettes Cooklang (en-tête YAML + image du même nom).
  Converties en articles par `integrations/cooklang.mjs` dans
  `shirones/content/<code>/posts/recettes/` (généré, ignoré par Git, ne pas éditer).
- `shirones/content/<code>/` : articles Markdown, séries, page À propos.
- `scripts/generate-images.mjs` : génère logo, favicons, bannière, couvertures (`pnpm images`).
- `.pages.yml` : configuration de Pages CMS.
- `src/components/`, `src/layouts/` : surcharges de composants du thème (à éviter si une
  option de config suffit).

## Le labo (surcouche Dany's Lab)

- Positionnement : « Un Neuchâtelois égaré à Berne » (EN : « A Romand astray in Bern »).
  Méthode : je teste, je note, j'ajuste. Signature : « +1. »
  Gamification : un article publié = +1 pas et jusqu'à 3 points de
  caractéristiques, donnés par les tags (Sport : Force, Food : Artisanat, Berne : Exploration,
  Tech : Compétences, Rencontre : Aisance ; `lab.statTags`) ou par le champ `stats` ; seuils dans
  `shirones/labConfig.ts`, titres et descriptions dans `lab.levels` / `lab.levelNotes`.
  Vocabulaire : piliers = quêtes principales. Leurs articles (`lab.kinds`, `getKind`) : Food teste une recette, Berne un lieu, Tech un outil,
  « validé » ou « non validé ». Sans tag de pilier = quête annexe (automatique : sport,
  rencontres, défis), « terminée » ou « échouée ». Dans un pilier, l'article lui-même est une recette, un lieu ou un outil, pas une quête. Deux voix : les articles sont écrits par Dany, en « je » ; tout le
  reste (interface, pages À propos, Events, Collaborer, Statut) est rédigé par le « Système » :
  neutre et scientifique, un laborantin qui observe « le sujet ». Phrases complètes,
  troisième personne, sans « je », sans point d'exclamation ni emoji. Une pointe d'humour
  pince-sans-rire de temps en temps, jamais aux dépens du lecteur ni dans les engagements
  envers les marques. Aucun nom ni visuel d'une œuvre existante.
- Couleurs : palette « Cobalt sky » (cobalt #0047AB, marine #000080, ciel #82C8E5, ardoise
  #6D8196), clair et sombre, dans le bloc `<style>` de `FooterConfig.html` (elle remplace les
  couleurs calculées par le thème). `--lab-accent` : progression du sujet. Le ciel est trop pâle
  pour du texte ou un trait sur fond blanc. Images : palette `C` de `scripts/generate-images.mjs`.
- Règles de design « Cozy · Simple · Opti » (internes, pas un slogan). Charte minimaliste et un peu geek : pas d'effets décoratifs (machine à écrire, carrousel,
  vagues, sélecteurs de couleurs) ; seul décor admis : le papier quadrillé très léger.
  Le côté « riche » est réservé aux données (fiches techniques, graphiques).
- Tout le site est un blog. Les 3 piliers sont des **tags** (pas des catégories) :
  Food, Berne, Tech (EN : Food, Bern, Tech). Un article peut en porter plusieurs ;
  le premier sert de pilier principal (`getPillarName`). Les recettes reçoivent le tag
  `recipes.defaultTag` automatiquement. Liste et icônes : `shirones/labConfig.ts` ;
  textes : `lab.pillars` des messages. Le menu les lie aux archives filtrées (`/archive/?tag=…`).
- Accueil (page 1) : `src/components/organisms/PostPage.astro` ajoute
  `src/components/lab/LabHome.astro` (fiche de personnage avec radar + carte « … en test », tuiles des
  piliers) avant la liste du thème (3 articles).
  « En cours » = l'expérience publiée la plus récente sans `experience.result`, sinon le
  dernier verdict (`approved` / `failed`). Le journal en pixels
  (`LabJournal.astro`, page Statut) couvre au plus `JOURNAL_MONTHS` (3) mois.
- Style « labo » global (papier quadrillé léger, `--lab-mono` pour les chiffres, bannière
  d'accueil plus basse, barre de catégories cachée sur l'accueil) : bloc `<style>` de
  `shirones/config/FooterConfig.html`.
- Cartes d'articles : surcharge `src/components/atoms/blog/PostCard.astro` (copie du thème) :
  pas de nombre de mots, ligne de fiche technique sous le résumé des expériences.
- Barre de rubriques : surcharge `src/components/organisms/CategoryBar.astro` : 3 piliers +
  quêtes annexes (toujours affichés, même vides), archives à droite.
- Liens (Luma, Instagram, YouTube, email) : `shirones/labConfig.ts`. Vide = masqué.
- Champs d'en-tête ajoutés aux articles et recettes (`src/content.config.ts`) :
  `experience` (bloc « Recette / Lieu / Outil / Quête #… » + « Verdict » avec Indice confort et barres),
  `sponsor` (mention « Collaboration commerciale », obligatoire pour tout contenu
  sponsorisé), `conceptual` (badge « Projet conceptuel »).
- Rendu de ces blocs : surcharge `src/components/content/Markdown.astro` (retrouve
  l'article par son URL). Calculs : `src/lab/experiences.ts` ; graphiques SVG : `src/lab/charts.ts`.
- Valeurs nutritionnelles des recettes : `integrations/nutrition.mjs`. Bloc `nutrition` manuel
  (format CookCLI, par portion) sinon calcul avec la Base de données suisse des valeurs nutritives
  (`shirones/nutrition/base-suisse.json`, `pnpm nutrition-db`) et les correspondances
  `shirones/nutrition/ingredients.yml`. Toujours citer la source (condition de réutilisation).
- Pages ajoutées : `src/pages/dashboard.astro`, `events.astro`, `collab.astro`,
  `experiences.csv.ts`. Textes des pages Events et Collaborer :
  `shirones/content/<code>/spec/events.md` et `collab.md`.
- Modèle d'étude de cas (brouillon) : `shirones/content/<code>/posts/modele-etude-de-cas/`.
- Liens de menu personnalisés : toujours leur donner un `pageKey` unique, sinon le
  thème les souligne sur les pages sans identifiant (articles, pages du labo).

## Multilingue

- Langues : `shirones/i18n/locales.mjs` (français = source, à la racine ; autres langues sous
  `/danys-lab/<code>/`). Une construction Astro par langue (`PUBLIC_SITE_LOCALE`),
  assemblées par `scripts/site.mjs` dans `dist/`.
- Contenu par langue : `shirones/content/<code>/`, `shirones/recipes/<code>/`,
  `shirones/i18n/messages/<code>.json`. Ne jamais écrire de texte visible en dur dans
  `shirones/config/` : passer par `messages`.
- Les traductions sont générées par `scripts/translate.mjs` (Claude) via
  `.github/workflows/translate.yml`, puis validées par Dany dans une PR. Corriger une
  traduction à la main est libre ; si on traduit soi-même une source française modifiée,
  lancer `pnpm translate --accept` pour que la CI ne la retraduise pas.
- Les slugs (noms de fichiers) sont identiques dans toutes les langues : le sélecteur
  de langue s'appuie dessus.

## Points d'attention

- Le site est servi sous `/danys-lab/` : les images doivent passer par des chemins relatifs
  (`shirones/assets/…`, `./cover.webp`) ou des chemins `public/` gérés par le thème ;
  tester avec `pnpm build && pnpm preview`.
- Le thème n'affiche côté navigateur que les icônes listées dans
  `node_modules/shirones/src/generated/local-icon-collections.ts`.
  Pour en ajouter (menu latéral sur téléphone) : `src/lab/icons.ts`, enregistré par la
  surcharge `src/components/atoms/display/Icon.svelte`. Icônes maison : `src/icons/lab-<nom>.svg`
  (nom `lab-<nom>`, lu aussi par astro-icon), ex. le blason bernois `lab-berne`.
- Les pages désactivées dans `shirones/config/` doivent aussi figurer dans `excludeRoutes`
  (`astro.config.mjs`).
- `@cooklang/cooklang` est figé en 0.18.7 (la 0.19.0 publiée est incomplète).
- Unités des minuteurs Cooklang : `s`, `min`, `h`.
- Garder les crédits au thème Shirone (LyraVoid) et au paquet `shirones` (yCENzh).
