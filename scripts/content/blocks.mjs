import path from 'node:path';
import katex from 'katex';
import { publishImage, publishPdf } from '#scripts/content/assets.mjs';
import { EMBED_DESCRIPTIONS, LABELS } from '#scripts/content/config.mjs';
import { getPage } from '#scripts/content/nav.mjs';
import { escapeHtml, replaceAsync } from '#scripts/content/text.mjs';

// in a div, so Markdown does not turn an address into a link
const linkCard = (href, label, about) =>
	`<div><a class="link-card" href="${escapeHtml(href)}"><span>${escapeHtml(label)}<small>${escapeHtml(about)}</small></span></a></div>\n`;

export const convertHints = (text, { lang }) =>
	text
		.replace(
			/{% hint style="(\w+)" %}/g,
			(_, style) => `<div class="hint ${style}" role="note" aria-label="${LABELS[lang][style]}">\n`,
		)
		.replace(/{% endhint %}/g, '\n</div>');

export const convertColumns = (text) =>
	text
		.replace(/{% columns %}/g, '<div class="columns">\n')
		.replace(/{% column[^%]*%}/g, '<div>\n')
		.replace(/{% endcolumns? %}/g, '\n</div>\n');

export const removeCodeWrappers = (text) => text.replace(/{% (end)?code[^%]*%}\n?/g, '');

export const convertEmbeds = (text) =>
	text.replace(/{% embed url="([^"]+)" %}/g, (_, url) =>
		linkCard(url, url.replace('https://github.com/', ''), EMBED_DESCRIPTIONS[url] ?? new URL(url).hostname),
	);

export const convertPageLinks = (text, { links, file }) =>
	text.replace(/{% content-ref url="([^"]+)" %}[\s\S]*?{% endcontent-ref %}/g, (_, target) => {
		const url = links.resolve(target);
		return linkCard(url, getPage(url.slice(1), file).label, url);
	});

export function convertTabs(text) {
	let count = 0;
	return text.replace(/{% tabs %}([\s\S]*?){% endtabs %}/g, (_, inner) => {
		const key = `tabs-${++count}`;
		const tabs = [...inner.matchAll(/{% tab title="([^"]*)" %}([\s\S]*?){% endtab %}/g)].map(
			([, title, content], index) => ({ title, content, id: `${key}-${index}`, first: index === 0 }),
		);
		const buttons = tabs.map(
			({ id, title, first }) =>
				`<button type="button" role="tab" id="${id}" aria-controls="${id}-panel" aria-selected="${first}"${first ? '' : ' tabindex="-1"'}>${escapeHtml(title)}</button>`,
		);
		const panels = tabs.map(
			({ id, content, first }) =>
				`<div role="tabpanel" id="${id}-panel" aria-labelledby="${id}"${first ? '' : ' hidden'}>\n\n${content.trim()}\n\n</div>`,
		);
		return `<div class="tabs">\n<div role="tablist">${buttons.join('')}</div>\n${panels.join('\n')}\n</div>`;
	});
}

export function convertFiles(text, { dir, lang }) {
	const { download, open } = LABELS[lang];
	return text.replace(/{% file src="([^"]+)" %}(?:\n([^\n{]+)\n{% endfile %})?/g, (_, src, caption) => {
		const { url, name, size } = publishPdf(path.join(dir, src));
		return [
			`<div class="file"><div><span>${escapeHtml(name)}</span><small>PDF · ${size}</small></div>`,
			`<a href="${url}" download>${download}</a>`,
			`<a href="${url}" target="_blank" rel="noopener">${open}</a></div>`,
			caption ? `\n<p class="caption">${escapeHtml(caption)}</p>` : '',
		].join('');
	});
}

export const convertMath = (text) =>
	text.replace(/^\$\$\n([\s\S]*?)\n\$\$$/gm, (_, tex) => {
		const math = katex.renderToString(tex.trim(), { displayMode: true, output: 'mathml' });
		return `<div class="math">${math.replace(/\n/g, ' ')}</div>`;
	});

export const convertCardTables = (text) =>
	text.replace(/<table[^>]*data-view="cards"[^>]*>([\s\S]*?)<\/table>/g, (table, inner) => {
		const headers = [...inner.matchAll(/<th(?=[ >])([^>]*)>/g)].map(([, attributes]) => attributes);
		const coverColumn = headers.findIndex((header) => header.includes('data-card-cover'));
		const rows = inner.split('<tbody>')[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g);

		const cards = [...rows].map(([, row]) => {
			const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(([, cell]) => cell);
			const cover = cells[coverColumn]?.match(/href="([^"]+)"/)?.[1];
			const content = cells
				.filter((cell, column) => cell && !headers[column].includes('data-hidden'))
				.map((cell) => `<div>${cell}</div>`);
			return `<div class="card">${cover ? `<img src="${cover}" alt="">` : ''}<div>${content.join('')}</div></div>`;
		});
		const size = table.includes('data-card-size="large"') ? ' large' : '';
		return `<div class="cards${size}">${cards.join('')}</div>`;
	});

export async function convertImages(text, { dir, file }) {
	const withLogos = text.replace(
		/<picture><source srcset="([^"]+)"[^>]*><img src="([^"]+)" alt="([^"]*)"[^>]*><\/picture>/g,
		(_, dark, light, alt) =>
			`<img src="${dark}" alt="${alt}" class="on-dark"><img src="${light}" alt="${alt}" class="on-light">`,
	);
	return replaceAsync(withLogos, /<img src="([^"]+)"([^>]*)>/g, async (_, src, attributes) => {
		if (/^https?:/.test(src)) throw new Error(`${file}: remote image ${src}`);
		const image = await publishImage(dir, src);
		// both sizes: no jump while loading
		const width = Number(attributes.match(/width="(\d+)"/)?.[1]) || image.width;
		const height = Math.round((width * image.height) / image.width);
		const otherAttributes = attributes.replace(/ ?width="\d+"/, '').trimEnd();
		return `<img src="${image.src}" width="${width}" height="${height}" loading="lazy" decoding="async"${otherAttributes}>`;
	});
}
