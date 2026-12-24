/**
 * Icônes en plus de celles que le thème embarque pour le navigateur
 * (node_modules/shirones/src/generated/local-icon-collections.ts).
 * Enregistrées par la surcharge src/components/atoms/display/Icon.svelte :
 * sans elles, le menu latéral (téléphone) n'affiche rien pour ces icônes.
 *
 * - Pour une icône Material Symbols : copier son `body` depuis
 *   node_modules/@iconify-json/material-symbols/icons.json.
 * - Icône maison « lab-<nom> » : fichier src/icons/lab-<nom>.svg (lu aussi par
 *   astro-icon côté serveur), ajouté ci-dessous.
 */
import berneSvg from "../icons/lab-berne.svg?raw";

const svgBody = (svg: string) => svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");

export const labIconCollections: { keyPrefix?: string; prefix: string; width: number; height: number; icons: Record<string, { body: string }> }[] = [
	{
		prefix: "material-symbols",
		width: 24,
		height: 24,
		icons: {
			"coffee-outline-rounded": {
				body: '<path fill="currentColor" d="M11 18q-2.925 0-4.962-2.037T4 11V5q0-.825.588-1.412T6 3h12.5q1.45 0 2.475 1.025T22 6.5t-1.025 2.475T18.5 10H18v1q0 2.925-2.037 4.963T11 18M6 8h10V5H6zm5 8q2.075 0 3.538-1.463T16 11v-1H6v1q0 2.075 1.463 3.538T11 16m7-8h.5q.625 0 1.063-.437T20 6.5t-.437-1.062T18.5 5H18zM5 21q-.425 0-.712-.288T4 20t.288-.712T5 19h14q.425 0 .713.288T20 20t-.288.713T19 21zm6-11"/>',
			},
		},
	},
	{
		// Nom « lab-<nom> » : même nom que le fichier lu par astro-icon.
		keyPrefix: "lab-",
		prefix: "lab",
		width: 24,
		height: 24,
		icons: {
			berne: { body: svgBody(berneSvg) },
		},
	},
];
