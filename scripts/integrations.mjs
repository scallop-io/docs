import { existsSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { SITE } from '#scripts/content/config.mjs';

const readJson = (name) => JSON.parse(readFileSync(`src/generated/${name}.json`, 'utf8'));
const { pairs } = readJson('nav');
const pageIds = new Set(readJson('docs').pages.map((page) => page.id));

const urlOf = (id) => `${SITE}/${id}`;
const idOf = (url) => new URL(url).pathname.replace(/^\/|\/$|\.html$/g, '');

/** Drops Starlight's English copies under /zh. Must run before search indexing. */
export const dropFallbackPages = {
	name: 'drop-fallback-pages',
	hooks: {
		'astro:build:done': ({ dir }) => {
			for (const id of pageIds) {
				const file = fileURLToPath(new URL(`zh/${id}.html`, dir));
				if (id && !pageIds.has(`zh/${id}`) && existsSync(file)) rmSync(file);
			}
		},
	},
};

export const pagesSitemap = sitemap({
	filter: (url) => pageIds.has(idOf(url)),
	serialize: ({ url }) => {
		const id = idOf(url);
		const otherId = pairs[id];
		if (otherId === undefined) return { url: urlOf(id) };

		const isChinese = id === 'zh' || id.startsWith('zh/');
		const [en, zh] = isChinese ? [otherId, id] : [id, otherId];
		return {
			url: urlOf(id),
			links: [
				{ lang: 'en', url: urlOf(en) },
				{ lang: 'zh-TW', url: urlOf(zh) },
			],
		};
	},
});

export const singleSitemap = {
	name: 'single-sitemap',
	hooks: {
		'astro:build:done': ({ dir }) => {
			renameSync(new URL('sitemap-0.xml', dir), new URL('sitemap.xml', dir));
			rmSync(new URL('sitemap-index.xml', dir));
		},
	},
};
