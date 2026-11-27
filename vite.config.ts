import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { withPwa } from '@vite-pwa/sveltekit';

export default defineConfig({
	plugins: [
		withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				// Every page is prerendered to static files; no server at runtime.
				adapter: adapter(),
				// GitHub Pages serves the site under /<repo>; the deploy workflow sets BASE_PATH.
				paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` }
			},
			{
				registerType: 'autoUpdate',
				injectRegister: 'auto',
				manifest: {
					name: '계산기',
					short_name: '계산기',
					description: '서버 없이 동작하는 다용도 계산기',
					lang: 'ko',
					display: 'standalone',
					background_color: '#f5f5f7',
					theme_color: '#f5f5f7',
					icons: [
						{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
						{ src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
						{ src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
						{ src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
						{
							src: 'maskable-icon-512x512.png',
							sizes: '512x512',
							type: 'image/png',
							purpose: 'maskable'
						}
					]
				}
			}
		)
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
