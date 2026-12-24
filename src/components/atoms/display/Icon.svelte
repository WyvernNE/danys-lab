<script lang="ts">
	// Surcharge du composant du thème : même code, plus les icônes de src/lab/icons.ts.
	import OfflineIcon from "@shirone/iconify-offline";
	import { addCollection } from "@shirone/iconify-offline-functions";
	import type { ComponentProps } from "svelte";
	import { localIconCollections } from "@/generated/local-icon-collections";
	import { labIconCollections } from "../../../lab/icons";

	for (const collection of localIconCollections) addCollection(collection);
	for (const { keyPrefix, ...collection } of labIconCollections) addCollection(collection, keyPrefix);

	let { icon, ...props }: ComponentProps<typeof OfflineIcon> = $props();
</script>

<OfflineIcon {icon} {...props} />
