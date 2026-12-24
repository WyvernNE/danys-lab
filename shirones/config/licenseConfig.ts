import type { LicenseConfig } from "@/types/config";
import { withUserConfig } from "@/utils/config-overlay.ts";

/**
 * Licence des articles, affichée en bas de chaque article.
 * Doit rester la même que celle du fichier LICENSE-CONTENT.md à la racine.
 */
export const licenseConfig: LicenseConfig = withUserConfig("license", {
	enable: true,
	name: "CC BY-NC-SA 4.0",
	url: "https://creativecommons.org/licenses/by-nc-sa/4.0/",
});
