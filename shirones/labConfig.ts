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
		{ key: "boissons", icon: "material-symbols:coffee-outline-rounded" },
		{ key: "berne", icon: "material-symbols:map-outline-rounded" },
		{ key: "tech", icon: "material-symbols:code-rounded" },
	],
	/**
	 * Gamification : chaque expérience publiée = +1 repère. Seuils (en repères)
	 * des niveaux ; leurs noms sont dans `lab.levels` des messages, même ordre.
	 */
	levels: [0, 5, 15, 30],
} as const;

export type PillarKey = (typeof labConfig.pillars)[number]["key"];
