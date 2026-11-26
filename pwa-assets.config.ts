import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Maskable and Apple icons get cropped by the OS, so fill the edges with the tile colour.
// Maskable keeps the glyph inside the 80% safe-zone circle; iOS only rounds the corners.
const background = '#1d1d1f';

export default defineConfig({
	preset: {
		...minimal2023Preset,
		maskable: { ...minimal2023Preset.maskable, padding: 0.2, resizeOptions: { background } },
		apple: { ...minimal2023Preset.apple, padding: 0.1, resizeOptions: { background } }
	},
	images: ['static/icon.svg']
});
