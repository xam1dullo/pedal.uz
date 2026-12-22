// Post-build: the 404 page is served at unknown addresses, so it must not hydrate as a route.
import { readFile, writeFile, rm } from 'node:fs/promises';

const dir = new URL('../dist/client/', import.meta.url);
const page = new URL('404.html', dir);
const html = await readFile(page, 'utf8');
await writeFile(page, html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/<link rel="modulepreload"[^>]*>/g, ''));
await rm(new URL('pages.json', dir), { force: true });

// /mashqlar/ and /mashqlar are one page: keep the address without the slash.
await rm(new URL('mashqlar/index.html', dir), { force: true });
const map = new URL('sitemap.xml', dir);
const xml = await readFile(map, 'utf8');
await writeFile(map, xml.replace(/\s*<url>\s*<loc>[^<]*\/mashqlar\/<\/loc>[\s\S]*?<\/url>/g, ''));
