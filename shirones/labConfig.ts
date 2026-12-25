/**
 * Réglages propres à Dany's Lab (hors thème Shirone).
 *
 * Laisse un lien vide ("") tant qu'il n'existe pas : le site le masque
 * automatiquement (ou affiche « bientôt » pour Luma).
 */
export const labConfig = {
	links: {
		/** Page Luma des events, ex. "https://lu.ma/dany" */
		luma: "https://luma.com/Kindysportypeople-bern?utm_source=blog",
		/**
		 * Identifiant du calendrier Luma pour l'intégrer sur la page Events (commence par
		 * « cal- »). Dans Luma : calendrier → Paramètres → Intégrer, il est dans le code
		 * fourni (…/embed/calendar/cal-XXXX/events). Vide = simple bouton vers Luma.
		 */
		lumaCalendarId: "cal-WdsniGXpjTGNnjc",
		/** ex. "https://www.instagram.com/ton-compte" */
		instagram: "",
		/** ex. "https://www.youtube.com/@ton-compte" */
		youtube: "",
		/** Adresse de contact pour les collaborations, ex. "hello@exemple.ch" */
		email: "",
		github: "https://github.com/WyvernNE",
	},
	/**
	 * Les 3 rubriques (piliers), dans l'ordre d'affichage. `key` relie un pilier à ses
	 * textes (`lab.pillars.<key>` dans shirones/i18n/messages/<langue>.json) ;
	 * la catégorie d'un article doit porter le nom traduit du pilier.
	 */
	pillars: [
		{ key: "food", icon: "lab-cafe", stat: "artisanat" },
		{ key: "berne", icon: "lab-berne", stat: "exploration" },
		{ key: "tech", icon: "material-symbols:code-rounded", stat: "competences" },
	],
	/**
	 * Caractéristiques du personnage, dans l'ordre du radar : la première en haut, puis dans
	 * le sens des aiguilles d'une montre (force et aisance en bas). Les tags donnent
	 * les points : +1 par pilier, et +1 par tag de `lab.statTags` (Sport : force, Rencontre :
	 * aisance). Le champ `stats` d'un article remplace ce calcul. 3 points au maximum.
	 */
	stats: ["exploration", "competences", "aisance", "force", "artisanat"],
	/**
	 * Gamification : chaque article publié = +1 pas (1000 = dernier seuil).
	 * Seuils (en pas) des niveaux ; leurs noms et descriptions sont dans `lab.levels`
	 * et `lab.levelNotes` des messages, même ordre.
	 */
	levels: [0, 10, 25, 50, 75, 100, 125, 175, 200, 250, 500, 1000],
} as const;

export type StatKey = (typeof labConfig.stats)[number];
export type PillarKey = (typeof labConfig.pillars)[number]["key"];
