// Serves dist/client the way Cloudflare static assets do: /imtihon -> imtihon.html, unknown -> 404.html.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';

const root = new URL('../dist/client/', import.meta.url).pathname;
const port = Number(process.env.PORT ?? 4002);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

createServer(async (req, res) => {
	const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
	const tries = path === '/' ? ['index.html'] : extname(path) ? [path] : [path + '.html', join(path, 'index.html')];
	for (const [file, code] of [...tries.map((t) => [t, 200]), ['404.html', 404]]) {
		try {
			let body = await readFile(join(root, file));
			const type = types[extname(file)] ?? 'application/octet-stream';
			const head = { 'content-type': type, 'cache-control': /^\/(assets|fonts)\//.test(path) ? 'public, max-age=31536000, immutable' : 'no-cache' };
			if (/text|javascript|xml|json/.test(type)) { body = gzipSync(body); head['content-encoding'] = 'gzip'; }
			res.writeHead(code, head).end(body);
			return;
		} catch {}
	}
	res.writeHead(404).end();
}).listen(port, () => console.log(`http://localhost:${port}`));
