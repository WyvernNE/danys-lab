import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { postSchema, momentSchema, specSchema, seriesSchema } from "shirones/collections";
import { currentLocaleCode } from "../shirones/i18n/locales.mjs";
import { messages } from "../shirones/i18n/messages.mjs";
import { labConfig } from "../shirones/labConfig";

const pillarNames: string[] = labConfig.pillars.map(
	(p) => (messages.lab.pillars as Record<string, { name: string }>)[p.key].name,
);

// Contenu de la langue en cours de construction : shirones/content/<langue>/.
const root = `./shirones/content/${currentLocaleCode()}`;

/**
 * Shirone content collections — inline schemas for full type safety and Astro
 * typegen support (a schema hidden behind a helper call cannot be
 * introspected). Edit the `base` paths if you moved the content directory;
 * the schemas themselves come from the theme.
 *
 * Generated from the theme's `src/integration/collections.manifest.json`.
 */
const posts = defineCollection({
	loader: glob({ base: `${root}/posts`, pattern: "**/*.{md,mdx}" }),
	// Dates acceptées aussi sous forme de texte ("2026-10-01"), comme les écrit
	// parfois Pages CMS.
	schema: postSchema
		.extend({
			published: z.coerce.date(),
			updated: z.coerce.date().optional(),
			// Bloc « Expérience #… / Verdict » affiché en tête et en fin d'article
			// (src/components/content/Markdown.astro). Clés identiques dans toutes les langues.
			// Pages CMS peut écrire un bloc vide (champs à null) : on l'ignore alors.
			experience: z.preprocess(
				(v) => (v && typeof v === "object" && (v as { number?: unknown }).number != null ? v : undefined),
				z
					.object({
						number: z.number().int().positive(),
						// Résultat de l'essai : approuvé (je le referais tel quel) ou raté.
						result: z.enum(["approved", "failed"]).nullish(),
						hypothesis: z.string(),
						variable: z.string().nullish(),
						duration: z.string().nullish(),
						// Indice confort sur 10. Absent : moyenne des critères.
						score: z.number().min(0).max(10).nullish(),
						// Critères notés sur 10 (3 au moins pour dessiner le radar).
						// Liste [{ name, score }] (format de Pages CMS) ou dictionnaire { Goût: 8 }.
						criteria: z
							.union([
								z.array(z.object({ name: z.string(), score: z.number().min(0).max(10) })),
								z.record(z.string(), z.number().min(0).max(10)),
							])
							.nullish(),
						keep: z.string().nullish(),
						drop: z.string().nullish(),
						next: z.string().nullish(),
					})
					.optional(),
			),
			// Caractéristiques gagnées : { exploration: 1, aisance: 1 }, 3 points au maximum.
			// Facultatif : sans ce champ, les points viennent des tags (getGains).
			// Pages CMS peut laisser des champs vides : on les retire.
			stats: z.preprocess(
				(v) => {
					if (!v || typeof v !== "object") return undefined;
					const filled = Object.entries(v).filter(([, n]) => n);
					return filled.length ? Object.fromEntries(filled) : undefined;
				},
				z
					.partialRecord(z.enum(labConfig.stats), z.number().int().positive())
					.refine(
						(s) => Object.values(s).reduce((a, n) => a + (n ?? 0), 0) <= 3,
						"stats : 3 points au maximum par article",
					)
					.optional(),
			),
			// Berne (blog) : adresses partagées depuis Google Maps, en « carnet d'adresses »
			// en fin d'article. Pages CMS peut écrire des entrées vides : on les retire.
			places: z.preprocess(
				(v) =>
					Array.isArray(v) ? v.filter((p) => p && typeof p === "object" && (p as { name?: unknown }).name) : undefined,
				z
					.array(
						z.object({
							name: z.string(),
							// Lien « Partager » de Google Maps (maps.app.goo.gl/… ou google.com/maps/…).
							maps: z.string().nullish(),
							// Adresse (ou nom + ville) : sert à afficher la carte intégrée.
							address: z.string().nullish(),
							note: z.string().nullish(),
						}),
					)
					.optional(),
			),
			// Tech : fiche outil (présentation d'un outil), en tête d'article.
			tool: z.preprocess(
				(v) => (v && typeof v === "object" && (v as { name?: unknown }).name ? v : undefined),
				z
					.object({
						name: z.string(),
						url: z.string().nullish(),
						kind: z.string().nullish(),
						price: z.string().nullish(),
						platforms: z.string().nullish(),
						pros: z.array(z.string()).nullish(),
						cons: z.array(z.string()).nullish(),
						alternatives: z.array(z.string()).nullish(),
						verdict: z.string().nullish(),
					})
					.optional(),
			),
			// Étude de cas non commandée : affiche le badge « Projet conceptuel ».
			conceptual: z.boolean().nullish(),
			// Contenu sponsorisé : nom du partenaire, affiché en tête (mention obligatoire).
			sponsor: z.string().nullish(),
		})
		.transform((data) => ({
			...data,
			// Les piliers sont des tags. Le thème, lui, affiche une catégorie : on lui donne
			// le premier tag de pilier, pour ne jamais voir « Sans catégorie ».
			category: data.category || (data.tags ?? []).find((tag) => pillarNames.includes(tag)) || messages.lab.quest.side,
		})),
});

const moments = defineCollection({
	loader: glob({ base: `${root}/moments`, pattern: "**/*.md" }),
	schema: momentSchema,
});

const spec = defineCollection({
	loader: glob({ base: `${root}/spec`, pattern: "**/*.{md,mdx}" }),
	schema: specSchema,
});

const series = defineCollection({
	loader: glob({ base: `${root}/series`, pattern: "**/*.md" }),
	schema: seriesSchema,
});

export const collections = { posts, moments, spec, series } as const;
