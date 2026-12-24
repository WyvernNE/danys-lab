// Formatage automatique du code (https://prettier.io).
// `pnpm format` corrige, `pnpm format:check` vérifie (lancé aussi par la CI).
/** @type {import("prettier").Config} */
export default {
	useTabs: true,
	printWidth: 120,
	plugins: ["prettier-plugin-astro", "prettier-plugin-svelte"],
	overrides: [
		{ files: "*.astro", options: { parser: "astro" } },
		{ files: ["*.yml", "*.yaml", "*.md"], options: { useTabs: false } },
	],
};
