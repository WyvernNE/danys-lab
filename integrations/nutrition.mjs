// Valeurs nutritionnelles des recettes Cooklang (encadré sous les ingrédients).
//
// Deux sources, dans cet ordre :
// 1. Le bloc `nutrition` de l'en-tête, saisi à la main, au format de CookCLI
//    (0.44+) : valeurs PAR PORTION. `nutrition: false` masque l'encadré.
// 2. Sinon, un calcul à partir des quantités de la recette et de la Base de
//    données suisse des valeurs nutritives (OSAV) :
//    - `shirones/nutrition/base-suisse.json` : la base (pnpm nutrition-db) ;
//    - `shirones/nutrition/ingredients.yml` : quel aliment de la base pour
//      quel ingrédient (toutes langues), modifiable depuis Pages CMS.
//    Les ingrédients sans correspondance ou sans quantité convertible en
//    grammes sont listés sous l'encadré (« Non comptés »).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DB_FILE = join(ROOT, "shirones/nutrition/base-suisse.json");
const MAP_FILE = join(ROOT, "shirones/nutrition/ingredients.yml");

// Ordre d'affichage. `keys` : noms acceptés dans le bloc manuel, comme CookCLI
// (nom schema.org ou alias, sans tenir compte de la casse, des tirets, des
// soulignés ni des espaces). `db` : clé dans base-suisse.json.
const NUTRIENTS = [
	{ id: "calories", keys: ["calories", "kcal", "cal", "energy"], unit: "kcal", db: "kcal" },
	{ id: "fat", keys: ["fatContent", "lipids", "fat", "fats", "lipid"], unit: "g", db: "fat" },
	{ id: "saturatedFat", keys: ["saturatedFatContent", "saturated-fat"], unit: "g", sub: true, db: "saturatedFat" },
	{
		id: "carbohydrates",
		keys: ["carbohydrateContent", "carbohydrates", "carbohydrate", "carbs"],
		unit: "g",
		db: "carbohydrates",
	},
	{ id: "sugars", keys: ["sugarContent", "sugars", "sugar"], unit: "g", sub: true, db: "sugars" },
	{ id: "fiber", keys: ["fiberContent", "fibers", "fiber", "fibre", "fibres"], unit: "g", db: "fiber" },
	{ id: "protein", keys: ["proteinContent", "proteins", "protein"], unit: "g", db: "protein" },
	{ id: "salt", keys: ["salt"], unit: "g", db: "salt" },
];

const normalizeKey = (k) =>
	String(k)
		.replace(/[-_\s]/g, "")
		.toLowerCase();
const normalizeName = (s) =>
	String(s ?? "")
		.normalize("NFC")
		.replace(/[’']/g, "'")
		.replace(/\s+/g, " ")
		.trim()
		.toLowerCase();
const escapeAttr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const MASS_IN_G = { g: 1, gr: 1, gram: 1, grams: 1, mg: 1e-3, milligram: 1e-3, milligrams: 1e-3 };
const ENERGY_IN_KCAL = {
	kcal: 1,
	cal: 1,
	calorie: 1,
	calories: 1,
	kj: 1 / 4.184,
	kilojoule: 1 / 4.184,
	kilojoules: 1 / 4.184,
};

// Unités Cooklang → grammes (masse) ou millilitres (volume, converti avec la
// densité de l'aliment, 1 par défaut).
const UNIT_MASS = { g: 1, gr: 1, kg: 1000, mg: 0.001, pincée: 0.4, pincées: 0.4, pinch: 0.4, pinches: 0.4 };
const UNIT_VOLUME = {
	ml: 1,
	cl: 10,
	dl: 100,
	l: 1000,
	"c. à café": 5,
	"c. à c.": 5,
	cc: 5,
	tsp: 5,
	teaspoon: 5,
	teaspoons: 5,
	"c. à soupe": 15,
	"c. à s.": 15,
	cs: 15,
	tbsp: 15,
	tablespoon: 15,
	tablespoons: 15,
};

/** Valeur d'un nutriment saisi à la main, dans son unité (kcal ou g), sinon null. */
export function nutrientAmount(value, unit) {
	if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : null;
	const match = /^\s*(\d+(?:[.,]\d+)?)\s*%?\s*([a-zA-Zµ]*)\s*$/.exec(String(value ?? ""));
	if (!match) return null;
	const n = Number(match[1].replace(",", "."));
	const written = match[2].toLowerCase();
	if (!written) return n;
	const factor = (unit === "kcal" ? ENERGY_IN_KCAL : MASS_IN_G)[written];
	return factor ? n * factor : null;
}

/** Bloc `nutrition` saisi à la main : [{ id, unit, sub, value }] (par portion). */
export function readNutrition(raw) {
	if (!raw || typeof raw !== "object") return [];
	const entries = Object.entries(raw instanceof Map ? Object.fromEntries(raw) : raw);
	const rows = [];
	for (const nutrient of NUTRIENTS) {
		const wanted = nutrient.keys.map(normalizeKey);
		const entry = entries.find(([k]) => wanted.includes(normalizeKey(k)));
		const value = entry ? nutrientAmount(entry[1], nutrient.unit) : null;
		if (value !== null) rows.push({ ...nutrient, value });
	}
	return rows;
}

/** Charge la base et les correspondances (une fois par conversion). */
export function loadNutritionData() {
	const db = existsSync(DB_FILE) ? JSON.parse(readFileSync(DB_FILE, "utf8")) : null;
	const mapping = new Map();
	if (existsSync(MAP_FILE)) {
		const list = parseYaml(readFileSync(MAP_FILE, "utf8"))?.ingredients ?? [];
		for (const entry of list) {
			const names = Array.isArray(entry?.names) ? entry.names : [entry?.names];
			for (const name of names) if (name) mapping.set(normalizeName(name), entry);
		}
	}
	return { db, mapping };
}

// Valeur numérique d'une quantité Cooklang (nombre, fraction, milieu d'un intervalle).
function numeric(value) {
	if (!value) return null;
	if (value.type === "range") {
		const a = numeric({ type: "number", value: value.value.start });
		const b = numeric({ type: "number", value: value.value.end });
		return a === null || b === null ? null : (a + b) / 2;
	}
	if (value.type !== "number") return null;
	const v = value.value;
	if (v.type === "regular") return v.value;
	if (v.type === "fraction") return v.value.whole + v.value.num / v.value.den;
	return null;
}

/** Poids en grammes d'un ingrédient, ou null s'il n'est pas convertible. */
function grams(quantity, entry, food) {
	const n = numeric(quantity?.value);
	if (n === null) return null;
	const unit = normalizeName(quantity.unit ?? "");
	if (!unit) return typeof entry.piece === "number" ? n * entry.piece : null;
	if (unit in UNIT_MASS) return n * UNIT_MASS[unit];
	if (unit in UNIT_VOLUME) return n * UNIT_VOLUME[unit] * (entry.density ?? food.density ?? 1);
	return null;
}

/**
 * Calcule les valeurs par portion à partir de la base.
 * @returns {{ rows, used, missing } | null}
 */
function computeNutrition(recipe, base, { db, mapping }) {
	if (!db) return null;
	const totals = Object.fromEntries(NUTRIENTS.map((n) => [n.id, 0]));
	const unknown = new Set();
	const used = [];
	const missing = [];
	const ingredients = recipe.ingredients.filter((i) => i.relation?.relation?.type !== "reference");
	for (const ing of ingredients) {
		const name = ing.alias ?? ing.name;
		const entry = mapping.get(normalizeName(ing.name)) ?? mapping.get(normalizeName(name));
		if (entry?.ignore) continue;
		const food = entry ? db.foods[String(entry.food)] : null;
		const weight = food ? grams(ing.quantity, entry, food) : null;
		if (!food || weight === null) {
			missing.push(name);
			continue;
		}
		const mass = weight * (typeof entry.factor === "number" ? entry.factor : 1);
		for (const n of NUTRIENTS) {
			const per100 = food[n.db];
			if (typeof per100 !== "number") unknown.add(n.id);
			else totals[n.id] += (per100 * mass) / 100;
		}
		used.push({ name, id: entry.food, food, mass });
	}
	if (!used.length) return null;
	const servings = base ?? 1;
	const rows = NUTRIENTS.filter((n) => !unknown.has(n.id)).map((n) => ({ ...n, value: totals[n.id] / servings }));
	return { rows, used, missing };
}

const roundNutrient = (n, unit) => (unit === "kcal" ? Math.round(n) : Math.round(n * 10) / 10);

/**
 * Encadré « Valeurs nutritionnelles » : colonne par portion (fixe) et colonne
 * pour toute la recette, qui suit le sélecteur de portions (spans .lab-qty).
 * Grille ARIA plutôt que <table> : le thème impose aux tableaux un habillage
 * (défilement, rembourrage !important) qu'on ne peut pas surcharger proprement.
 * @param {object} options { db, mapping, manual, code, file, warn }
 */
export function nutritionBox(options, recipe, base, t) {
	const { manual, code, file, warn = () => {} } = options;
	const n = t.nutrition;
	if (manual === false) return "";
	let rows = readNutrition(manual);
	let computed = null;
	if (!rows.length) {
		computed = computeNutrition(recipe, base, options);
		if (!computed) return "";
		rows = computed.rows;
		if (computed.missing.length) warn(`[nutrition] ${file} : non comptés (${computed.missing.join(", ")}).`);
	}
	if (!rows.length) return "";

	// Sans nombre de portions, pas de colonne « Total ».
	const total = base ?? 1;
	const number = new Intl.NumberFormat(code, { maximumFractionDigits: 1 });
	const cell = (value, unit) => `${number.format(roundNutrient(value, unit))} ${unit}`;
	const head = [
		`<div role="row" class="lab-nutrition__row lab-nutrition__head">`,
		`<span role="columnheader"></span>`,
		`<span role="columnheader">${n.perServing}</span>`,
		base
			? `<span role="columnheader">${n.total.replace("{n}", `<span data-servings-count>${total}</span>`)}</span>`
			: "",
		`</div>`,
	].join("");
	const body = rows
		.map((r) =>
			[
				`<div role="row" class="lab-nutrition__row${r.sub ? " is-sub" : ""}">`,
				`<span role="rowheader">${r.sub ? `${n.of} ` : ""}${n[r.id]}</span>`,
				`<span role="cell">${cell(r.value, r.unit)}</span>`,
				base
					? `<span role="cell"><span class="lab-qty" data-qty="${r.value * total}" data-unit="${r.unit}">${cell(r.value * total, r.unit)}</span></span>`
					: "",
				`</div>`,
			].join(""),
		)
		.join("");

	const notes = [];
	if (computed) {
		const { db } = options;
		const source = code === "fr" ? db.source : (db.sourceEn ?? db.source);
		notes.push(
			`<p class="lab-nutrition__note">${n.computed} ${n.source} <a href="${escapeAttr(db.url)}" target="_blank" rel="noopener">${source}</a>${db.version ? ` (V ${db.version})` : ""}.</p>`,
		);
		if (computed.missing.length) {
			notes.push(`<p class="lab-nutrition__note">${n.missing} ${computed.missing.join(", ")}.</p>`);
		}
		const grams = new Intl.NumberFormat(code, { maximumFractionDigits: 0 });
		const items = computed.used
			.map(
				(u) =>
					`<li>${u.name} → ${u.food[code] ?? u.food.en ?? u.food.fr} <span class="lab-nutrition__id">#${u.id} · ${grams.format(u.mass)} g</span></li>`,
			)
			.join("");
		notes.push(`<details class="lab-nutrition__details"><summary>${n.details}</summary><ul>${items}</ul></details>`);
	} else {
		notes.push(`<p class="lab-nutrition__note">${n.note}</p>`);
	}

	return [
		`<section class="lab-nutrition${base ? "" : " is-single"}" aria-labelledby="lab-nutrition-title">`,
		`<p class="lab-nutrition__title" id="lab-nutrition-title">${n.title}</p>`,
		`<div role="table" aria-labelledby="lab-nutrition-title" class="lab-nutrition__grid">${head}${body}</div>`,
		...notes,
		`</section>`,
	].join("");
}
