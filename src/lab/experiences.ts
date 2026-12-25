/**
 * Données « Expérience » de Dany's Lab, calculées au build.
 * Source : le bloc `experience` dans l'en-tête des articles et des recettes.
 */
import type { CollectionEntry } from "astro:content";
import { getSortedPosts } from "@utils/content-utils";
import { getPostUrl } from "@utils/url-utils";
import { labConfig, type StatKey } from "../../shirones/labConfig";
import { messages } from "../../shirones/i18n/messages.mjs";

type Post = CollectionEntry<"posts">;
export type ExperienceData = NonNullable<Post["data"]["experience"]>;

export interface Experience {
	post: Post;
	url: string;
	data: ExperienceData;
	/** Indice confort (donné, ou moyenne des critères), arrondi au dixième. */
	score: number | null;
	/** Expérience précédente notée dans le même pilier. */
	previous: { number: number; score: number } | null;
	/** Écart avec l'expérience précédente du même pilier. */
	delta: number | null;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Critères sous forme de dictionnaire { nom: note }, quel que soit le format saisi. */
export function getCriteria(data: ExperienceData): Record<string, number> {
	const c = data.criteria;
	if (!c) return {};
	if (Array.isArray(c)) return Object.fromEntries(c.map((x) => [x.name, x.score]));
	return c;
}

export function computeScore(data: ExperienceData): number | null {
	if (typeof data.score === "number") return round1(data.score);
	const values = Object.values(getCriteria(data));
	if (!values.length) return null;
	return round1(values.reduce((a, b) => a + b, 0) / values.length);
}

/** Toutes les expériences publiées, triées par numéro. */
export async function getExperiences(): Promise<Experience[]> {
	const posts = (await getSortedPosts()).filter((p) => p.data.experience);
	const sorted = posts.sort((a, b) => a.data.experience!.number - b.data.experience!.number);
	const lastByPillar = new Map<string, { number: number; score: number }>();
	return sorted.map((post) => {
		const data = post.data.experience!;
		const score = computeScore(data);
		const pillar = getPillarName(post) ?? "";
		const previous = lastByPillar.get(pillar) ?? null;
		const delta = previous && score !== null ? round1(score - previous.score) : null;
		if (score !== null) lastByPillar.set(pillar, { number: data.number, score });
		return { post, url: getPostUrl(post), data, score, previous, delta };
	});
}

/** Expérience correspondant à une adresse de page (ou null). */
export async function findExperienceByPath(pathname: string): Promise<Experience | null> {
	const clean = (p: string) => decodeURI(p).replace(/\/+$/, "");
	const target = clean(pathname);
	const all = await getExperiences();
	return all.find((e) => clean(e.url) === target) ?? null;
}

/** Article correspondant à une adresse de page (ou null). */
export async function findPostByPath(pathname: string): Promise<Post | null> {
	const clean = (p: string) => decodeURI(p).replace(/\/+$/, "");
	const target = clean(pathname);
	const posts = await getSortedPosts();
	return posts.find((p) => clean(getPostUrl(p)) === target) ?? null;
}

/** « 7 » → « #007 » */
export const formatNumber = (n: number) => `#${String(n).padStart(3, "0")}`;

/** Score au format de la langue : 7.8 → « 7,8 » en français. */
export function formatScore(n: number, lang: string): string {
	return n.toLocaleString(lang, {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	});
}

/** Nom du pilier d'un article : le premier de ses tags qui est un pilier. */
export function getPillarName(post: Post): string | null {
	const names = getPillars().map((p) => p.name);
	return (post.data.tags ?? []).find((tag) => names.includes(tag)) ?? null;
}

/** Les 3 piliers (Food, Berne, Tech) avec leurs textes traduits. */
export function getPillars() {
	const texts = messages.lab.pillars as Record<string, { name: string; description: string }>;
	return labConfig.pillars.map((p) => ({ ...p, ...texts[p.key] }));
}

/** Numéro du pas d'un article : sa place dans l'ordre de publication (1 = le premier). */
export async function getStep(post: Post): Promise<number> {
	const sorted = [...(await getSortedPosts())].sort(
		(a, b) => a.data.published.getTime() - b.data.published.getTime() || a.id.localeCompare(b.id),
	);
	return sorted.findIndex((p) => p.id === post.id) + 1;
}

/**
 * Ce que l'article teste, selon son pilier : une recette (Food), un lieu (Berne), un outil
 * (Tech) ; sinon une quête. Textes : `lab.kinds` des messages.
 */
export function getKind(post: Post) {
	const pillar = getPillars().find((p) => p.name === getPillarName(post));
	return messages.lab.kinds[pillar?.key ?? "quest"];
}

/** Nombre maximum de points par article (aussi vérifié pour le champ `stats`). */
const MAX_GAINS = 3;

/**
 * Caractéristiques gagnées avec un article : le champ `stats` s'il existe, sinon les tags
 * (+1 par pilier, +1 par tag de `lab.statTags`), dans l'ordre où ils sont écrits.
 */
export function getGains(post: Post): { key: StatKey; name: string; value: number }[] {
	const statTags = Object.entries(messages.lab.statTags) as [StatKey, string[]][];
	const fromTags = (post.data.tags ?? []).map(
		(tag) => getPillars().find((p) => p.name === tag)?.stat ?? statTags.find(([, tags]) => tags.includes(tag))?.[0],
	);
	const unique = [...new Set(fromTags.filter((key) => key !== undefined))].slice(0, MAX_GAINS);
	const gains: Partial<Record<StatKey, number>> = post.data.stats ?? Object.fromEntries(unique.map((key) => [key, 1]));
	return labConfig.stats
		.filter((key) => gains[key])
		.map((key) => ({ key, name: messages.lab.stats[key], value: gains[key] ?? 0 }));
}

/** Total des caractéristiques pour une liste d'articles, dans l'ordre du radar. */
export function getStats(posts: Post[]) {
	return labConfig.stats.map((key) => ({
		name: messages.lab.stats[key],
		value: posts.flatMap(getGains).reduce((sum, g) => sum + (g.key === key ? g.value : 0), 0),
	}));
}

/** Niveau gagné exactement à ce pas (ou null). */
export const getLevelUp = (step: number) =>
	step > 0 && (labConfig.levels as readonly number[]).includes(step) ? getLevel(step) : null;

/** Niveau atteint pour un nombre de pas, et progression vers le suivant. */
export function getLevel(landmarks: number) {
	const names = messages.lab.levels as string[];
	const notes = messages.lab.levelNotes as string[];
	const thresholds = labConfig.levels as readonly number[];
	let index = 0;
	thresholds.forEach((t, i) => {
		if (landmarks >= t) index = i;
	});
	const next = index + 1 < thresholds.length ? thresholds[index + 1] : null;
	return {
		number: index + 1,
		name: names[index] ?? "",
		note: notes[index] ?? "",
		nextName: next !== null ? (names[index + 1] ?? "") : null,
		remaining: next !== null ? next - landmarks : 0,
		/** Seuil affiché dans la barre : celui du prochain niveau. */
		target: next ?? thresholds[index],
		progress: next !== null ? landmarks / next : 1,
	};
}
