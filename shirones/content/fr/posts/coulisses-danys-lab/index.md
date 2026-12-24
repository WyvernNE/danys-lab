---
# BROUILLON — à relire par Dany. Les repères « À compléter » sont à remplir ou à supprimer,
# puis retire `draft: true` pour publier.
title: "Comment j'ai construit Dany's Lab"
published: 2026-12-24
description: "L'identité, les outils et les choix derrière ce site, mis à jour quand il change."
tags: [Tech, Code, IA]
draft: true
---

Ce site est lui-même une expérience. Voici comment il est fait, pourquoi il
ressemble à ça, et ce qui a changé en chemin. Le code est sur
[GitHub](https://github.com/WyvernNE/danys-lab). Je mets cette page à jour quand le
site évolue.

## Pourquoi ce site

Un Neuchâtelois perdu à Berne a besoin de repères. J'ai choisi de les trouver
comme je sais le faire : je teste, je note, j'ajuste. Ce site est le carnet de
bord de ces essais, et mon bac à sable pour tester des idées.

> **[À compléter : la vraie raison de te lancer, en une ou deux phrases. Par
> exemple ce qui t'a décidé à l'automne 2026, ou ce que tu veux en retirer.]**

## L'identité

**La règle : Cozy · Simple · Opti.** Un site chaleureux, sans fioritures, qui
charge vite. Pas d'effet machine à écrire, pas de carrousel, pas de vagues. Le
seul décor, c'est un papier quadrillé très léger en fond, comme un cahier de
labo. Le côté « riche » est réservé aux données : fiches techniques, graphiques,
journal en pixels.

**Le logo** : une tasse avec un « D », en brun sur crème (et l'inverse en mode
sombre). Toutes les images du site (logo, favicons, bannière, couvertures) sont
dessinées par un petit script, pour rester cohérentes.

**Les couleurs** : une palette café.

| Nom | Couleur | Usage |
| --- | --- | --- |
| Espresso | `#2b1a12` | Texte foncé, fonds sombres |
| Brun | `#6f4a32` | Couleur principale, logo |
| Caramel | `#a8714a` | Accents |
| Latte | `#e0b98f` | Accents clairs |
| Crème | `#f6e7d8` | Fonds clairs |
| Matcha | `#7d9a4f` | Touche de vert, rare |

Le thème calcule le reste à partir d'une seule teinte : 35°, un brun café.

**Les polices** : [Outfit](https://fonts.google.com/specimen/Outfit) pour le
texte, ronde et lisible, et [JetBrains Mono](https://www.jetbrains.com/lp/mono/)
pour les chiffres et le code, pour le côté fiche technique.

**Les icônes** : une tasse de café minimaliste pour Food, le blason du canton
(l'ours) pour Berne.

**Les petits détails** : chaque expérience rapporte +1 repère, et les repères
font monter de niveau, de « Fraîchement débarqué » à « Bernois d'adoption ». En
bas de chaque page, un discret 改善 (*kaizen*, l'amélioration continue). Et la
signature : *Un peu moins perdu qu'hier.*

> **[À compléter : d'où vient le clin d'œil au japonais, et ce que « kaizen »
> représente pour toi.]**

## Les outils

| Outil | Rôle | Pourquoi |
| --- | --- | --- |
| [Astro](https://astro.build) | Générateur du site | Des pages statiques, donc rapides, et du code quand j'en ai besoin. |
| [Shirone](https://github.com/LyraVoid) (paquet `shirones`) | Thème | Un blog complet dès le départ ; je le configure au lieu de tout recoder. |
| [Cooklang](https://cooklang.org) | Recettes | Une recette en texte simple, qui sait recalculer les quantités selon le nombre de portions. |
| [Pages CMS](https://pagescms.org) | Écrire depuis le navigateur | Pas besoin d'ouvrir un éditeur de code pour publier un article. |
| [GitHub Pages](https://pages.github.com) | Hébergement | Gratuit, et chaque publication est une simple fusion sur GitHub. |
| [GoatCounter](https://www.goatcounter.com) | Statistiques de visite | Sans cookies, donc sans bandeau à accepter. |
| [Luma](https://luma.com) | Events | Le calendrier de mes events, intégré à la page [Events](/danys-lab/events/). |
| [Claude](https://claude.ai) | IA | Traductions automatiques que je relis, et un coup de main sur le code. |

> **[À compléter : pourquoi Astro plutôt qu'un autre outil (WordPress, Notion…),
> et comment tu as trouvé le thème Shirone.]**

Le code est public sur [GitHub](https://github.com/WyvernNE/danys-lab), comme un cahier de labo ouvert :

::github{repo="WyvernNE/danys-lab"}

## Les choix

- **Tout est un blog.** Pas de rubriques cloisonnées : chaque article porte un ou
  plusieurs tags, et l'accueil mélange les derniers articles.
- **Trois piliers, chacun son format.** [Food](/danys-lab/archive/?tag=Food) est
  un livre de recettes, avec un nombre de portions ajustable.
  [Berne](/danys-lab/archive/?tag=Berne) est un blog classique, avec les
  adresses sur Google Maps. [Tech](/danys-lab/archive/?tag=Tech) présente des
  outils ou des réflexions, comme celle-ci.
- **Des expériences mesurées.** Un article peut être une expérience numérotée,
  avec une hypothèse, un verdict et un Indice confort sur 10. Les chiffres sont
  regroupés sur le [tableau de bord](/danys-lab/dashboard/).
- **Français d'abord.** J'écris en français, l'IA traduit en anglais, et je
  valide chaque traduction avant sa mise en ligne.
- **Une routine simple.** Je travaille sur une branche `dev`, je vérifie que le
  site se construit sans erreur, puis je publie en fusionnant vers `main`.

## Le journal

- **Septembre 2026** : premières lignes. Un portfolio avec un labo café.
- **Octobre 2026** : passage au thème Shirone, recettes en Cooklang, Pages CMS et
  site bilingue français-anglais.
- **Novembre 2026** : refonte « Cozy · Simple · Opti ». Le site devient le
  carnet d'un Neuchâtelois perdu à Berne, avec ses repères et ses niveaux.
- **Décembre 2026** : quatre piliers (Boire, Bouger, Berne, Bâtir) deviennent
  trois tags, Food · Berne · Tech, chacun avec son format. Arrivent aussi le
  niveau de repères sur l'accueil, l'expérience en cours, le journal en pixels,
  le calendrier Luma et les statistiques de visite.

> **[À compléter : ce que tu as appris en route, ou ce que tu changerais si tu
> recommençais.]**

*Un peu moins perdu qu'hier.*
