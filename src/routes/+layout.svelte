<script lang="ts">
	import '#lib/styles/base.css';
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { pwaInfo } from 'virtual:pwa-info';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const webManifestLink = pwaInfo ? pwaInfo.webManifest.linkTag : '';

	onMount(async () => {
		if (pwaInfo) {
			const { registerSW } = await import('virtual:pwa-register');
			registerSW({ immediate: true });
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={asset('favicon.ico')} sizes="48x48" />
	<link rel="icon" href={asset('icon.svg')} type="image/svg+xml" />
	<link rel="apple-touch-icon" href={asset('apple-touch-icon-180x180.png')} />
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- static manifest link generated at build time -->
	{@html webManifestLink}
</svelte:head>

{@render children()}
