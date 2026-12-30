// Checks dist/. Run `pnpm build` first.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';

const REQUIRED_FILES = ['404.html', 'sitemap.xml', 'robots.txt', 'llms.txt', 'pagefind/pagefind.js'];
const LEFTOVER_SYNTAX = /```|\{%|\/broken\/pages|\.gitbook|\uE000/;

const errors = new Set();
const expect = (ok, message) => ok || errors.add(message);

const livePaths = readFileSync('scripts/livePaths.txt', 'utf8').trim().split('\n');
const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8'));
const docs = JSON.parse(readFileSync('src/generated/docs.json', 'utf8'));
const htmlFiles = readdirSync('dist', { recursive: true }).filter((file) => file.endsWith('.html'));

const isFile = (file) => existsSync(file) && statSync(file).isFile();

/** Same lookup Vercel does with cleanUrls. */
function fileFor(url) {
	const path = decodeURI(url.split(/[?#]/)[0]).replace(/\/$/, '');
	return [`dist${path}`, `dist${path}.html`, `dist${path}/index.html`].find(isFile);
}

const idCache = new Map();
function idsIn(file) {
	if (!idCache.has(file)) {
		const ids = [...readFileSync(file, 'utf8').matchAll(/\sid="?([^"\s>]+)/g)].map(([, id]) => id);
		idCache.set(file, new Set(ids));
	}
	return idCache.get(file);
}

function checkPages() {
	for (const path of livePaths) {
		expect(fileFor(path), `missing page ${path}`);
		const copy = `dist${path === '/' ? '/index' : path}.md`;
		expect(isFile(copy), `missing Markdown copy of ${path}`);
		if (isFile(copy)) expect(!readFileSync(copy, 'utf8').includes('.gitbook/'), `${copy}: broken picture`);
	}
	for (const file of htmlFiles) {
		const path = `/${file.replace(/(index)?\.html$/, '')}`;
		expect(file === '404.html' || livePaths.includes(path), `unexpected page ${path}`);
		expect(!LEFTOVER_SYNTAX.test(readFileSync(`dist/${file}`, 'utf8')), `${file}: leftover GitBook syntax`);
	}
}

function checkFiles() {
	for (const file of REQUIRED_FILES) expect(isFile(`dist/${file}`), `missing ${file}`);
	const count = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>/g)].length;
	expect(count === livePaths.length, `sitemap has ${count} pages, expected ${livePaths.length}`);
}

function checkRedirects() {
	for (const { source, destination } of redirects) {
		expect(fileFor(destination), `redirect ${source} -> missing ${destination}`);
		expect(!livePaths.includes(source), `redirect ${source} hides a real page`);
	}
}

function checkLinks() {
	let count = 0;
	for (const file of htmlFiles) {
		const html = readFileSync(`dist/${file}`, 'utf8');
		expect(!/<a\b(?:(?!<\/a>).)*?<a\b/s.test(html), `${file}: link inside a link`);
		for (const [, url] of html.matchAll(/\s(?:href|src)="((?!\/\/)[/#][^"]*)"/g)) {
			count++;
			const target = url.startsWith('#') ? `dist/${file}` : fileFor(url);
			const anchor = decodeURIComponent(url.split('#')[1] ?? '');
			expect(target, `${file}: broken link ${url}`);
			if (target && anchor) expect(idsIn(target).has(anchor), `${file}: missing anchor ${url}`);
		}
	}
	expect(idsIn('dist/token/vesca.html').has('id-9857'), 'the Scallop app links to /token/vesca#id-9857');
	return count;
}

function checkMcpLinks() {
	for (const { id, sections } of docs.pages) {
		const ids = idsIn(fileFor(`/${id}`));
		for (const { anchor } of sections) expect(!anchor || ids.has(anchor), `MCP: no #${anchor} on /${id}`);
	}
}

checkPages();
checkFiles();
checkRedirects();
const linkCount = checkLinks();
checkMcpLinks();

console.log(`${livePaths.length} pages, ${redirects.length} redirects, ${linkCount} links checked`);
if (errors.size) {
	console.error([...errors].join('\n'));
	process.exit(1);
}
console.log('All good');
