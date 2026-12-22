import { defineConfig } from 'vite';
import { tanstackStart } from '@octanejs/tanstack-start/plugin/vite';

export default defineConfig({
	plugins: [
		tanstackStart({
			compiled: true,
			// Every page is written to dist/client as plain HTML, so the first paint needs no server and no JavaScript.
			prerender: { enabled: true, crawlLinks: true, autoSubfolderIndex: false, failOnError: true },
			pages: [{ path: '/' }, { path: '/404', sitemap: { exclude: true } }],
			sitemap: { enabled: true, host: 'https://pedal.uz' },
		}),
	],
});
