/**
 * Icônes en plus de celles que le thème embarque pour le navigateur
 * (node_modules/shirones/src/generated/local-icon-collections.ts).
 * Enregistrées par la surcharge src/components/atoms/display/Icon.svelte :
 * sans elles, le menu latéral (téléphone) n'affiche rien pour ces icônes.
 *
 * - Pour une icône Material Symbols : ajouter une collection
 *   { prefix: "material-symbols", width: 24, height: 24, icons: { nom: { body } } }
 *   avec le `body` copié depuis node_modules/@iconify-json/material-symbols/icons.json.
 * - Icône maison « lab-<nom> » : fichier src/icons/lab-<nom>.svg (lu aussi par
 *   astro-icon côté serveur), ajouté ci-dessous.
 */
import berneSvg from "../icons/lab-berne.svg?raw";
import cafeSvg from "../icons/lab-cafe.svg?raw";

const svgBody = (svg: string) => svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

export const labIconCollections: {
	keyPrefix?: string;
	prefix: string;
	width: number;
	height: number;
	icons: Record<string, { body: string }>;
}[] = [
	{
		// Nom « lab-<nom> » : même nom que le fichier lu par astro-icon.
		keyPrefix: "lab-",
		prefix: "lab",
		width: 24,
		height: 24,
		icons: {
			berne: { body: svgBody(berneSvg) },
			cafe: { body: svgBody(cafeSvg) },
		},
	},
];
