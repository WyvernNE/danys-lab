// Importe la Base de données suisse des valeurs nutritives (OSAV) dans
// `shirones/nutrition/base-suisse.json`, lu par le convertisseur de recettes
// (integrations/cooklang.mjs) pour calculer les valeurs nutritionnelles.
//
//   pnpm nutrition-db               télécharge la dernière version (FR + EN)
//   pnpm nutrition-db fr.xlsx en.xlsx   lit des fichiers déjà téléchargés
//
// Source : https://naehrwertdaten.ch/fr/downloads/ — téléchargement gratuit,
// réutilisation autorisée (aussi commerciale) « sous réserve de mentionner la
// source » : le site la cite sous chaque encadré calculé.
//
// Seuls les nutriments affichés sur le site sont gardés, pour 100 g de portion
// comestible. « n.i. » (non indiqué) devient null.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import readExcelFile from "read-excel-file/node";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = join(ROOT, "shirones/nutrition/base-suisse.json");
const DOWNLOADS = {
	fr: "https://naehrwertdaten.ch/wp-content/uploads/2026/07/Base_de_donnees_suisse_des_valeurs_nutritives.xlsx",
	en: "https://naehrwertdaten.ch/wp-content/uploads/2026/07/Swiss_food_composition_database.xlsx",
};

// Colonne de la base (début de l'en-tête, version française) → clé du site.
const COLUMNS = {
	kcal: "Energie, kilocalories",
	fat: "Lipides, totaux",
	saturatedFat: "Acides gras, saturés",
	carbohydrates: "Glucides, disponibles",
	sugars: "Sucres",
	fiber: "Fibres alimentaires",
	protein: "Protéines",
	salt: "Sel (NaCl)",
};

async function load(source) {
	if (/^https?:/.test(source)) {
		const response = await fetch(source);
		if (!response.ok) throw new Error(`${source} : HTTP ${response.status}`);
		return Buffer.from(await response.arrayBuffer());
	}
	return readFileSync(source);
}

const strip = (s) =>
	String(s ?? "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.trim();

const fr = await readExcelFile(await load(process.argv[2] ?? DOWNLOADS.fr));
const en = await readExcelFile(await load(process.argv[3] ?? DOWNLOADS.en));

const title = String(fr[0].data[0][0]);
const version = /V\s*([\d.]+)\s*\(([^)]+)\)/.exec(title);
const foods = {};

for (const { sheet, data } of fr) {
	const header = data[2];
	if (header?.[0] !== "ID" || !header.includes("Nom")) continue;
	const col = (start) => header.findIndex((h) => strip(h).startsWith(strip(start)));
	const idx = Object.fromEntries(Object.entries(COLUMNS).map(([k, v]) => [k, col(v)]));
	const missing = Object.entries(idx).filter(([, i]) => i < 0);
	if (missing.length) throw new Error(`${sheet} : colonnes introuvables (${missing.map(([k]) => k).join(", ")})`);
	const name = col("Nom");
	const density = col("Densité");
	for (const row of data.slice(3)) {
		const id = row[0];
		if (typeof id !== "number") continue;
		const food = { fr: row[name], density: typeof row[density] === "number" ? row[density] : null };
		for (const [key, i] of Object.entries(idx)) food[key] = typeof row[i] === "number" ? row[i] : null;
		foods[id] = food;
	}
}

for (const { data } of en) {
	if (data[2]?.[0] !== "ID" || !data[2].includes("Name")) continue;
	const name = data[2].findIndex((h) => strip(h) === "name");
	for (const row of data.slice(3)) if (foods[row[0]]) foods[row[0]].en = row[name];
}

const out = {
	source: "Base de données suisse des valeurs nutritives, OSAV",
	sourceEn: "Swiss Food Composition Database, FSVO",
	url: "https://naehrwertdaten.ch",
	version: version ? version[1] : null,
	date: version ? version[2] : null,
	unit: "par 100 g de portion comestible ; densité en g/ml",
	foods,
};
mkdirSync(dirname(OUTPUT), { recursive: true });
// Un aliment par ligne : diff lisible quand la base est mise à jour.
const { foods: list, ...meta } = out;
const lines = Object.entries(list).map(([id, f]) => `\t\t"${id}": ${JSON.stringify(f)}`);
const head = JSON.stringify(meta, null, "\t").slice(0, -2);
writeFileSync(OUTPUT, `${head},\n\t"foods": {\n${lines.join(",\n")}\n\t}\n}\n`);
console.log(`[nutrition] ${Object.keys(foods).length} aliments, version ${out.version} (${out.date}) → ${OUTPUT}`);
