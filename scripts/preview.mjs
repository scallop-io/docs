// `astro preview` cannot run the api/ functions.
import { existsSync, readFileSync } from 'node:fs';
import { preview } from 'vite';
import { localApi } from '#scripts/localApi.mjs';

const server = await preview({
	configFile: false,
	appType: 'custom',
	build: { outDir: 'dist' },
	preview: { port: 4377 },
	plugins: [localApi],
});

// like Vercel: /token/vesca is token/vesca.html, wrong URLs get 404.html
server.middlewares.use((req, res) => {
	const { pathname } = new URL(req.url, 'http://localhost');
	const file = `dist${decodeURI(pathname).replace(/\/$/, '') || '/index'}.html`;
	const found = existsSync(file);
	res.writeHead(found ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
	res.end(readFileSync(found ? file : 'dist/404.html'));
});
server.printUrls();
