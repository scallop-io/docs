import { readFileSync } from 'node:fs';
import path from 'node:path';
import { LANGS, TRANSLATED_PATHS } from '#scripts/content/config.mjs';
import { flatten } from '#src/flatten.ts';

/** en/scallop-lend/lending/README.md -> scallop-lend/lending, and zh/README.md -> zh */
export function pageIdOf(file) {
	const [lang, ...rest] = path.normalize(file).split('/');
	const page = rest
		.join('/')
		.replace(/\.md$/, '')
		.replace(/(^|\/)README$/, '');
	return [LANGS[lang], page].filter(Boolean).join('/');
}

/** "PROTOCOL" -> "Protocol", "other" -> "Other" */
const groupLabel = (label) =>
	label.replace(/^[A-Z]+$/, (word) => word.toLowerCase()).replace(/^[a-z]/, (letter) => letter.toUpperCase());

function readNav(lang) {
	const groups = [{ label: '', items: [] }];
	for (const line of readFileSync(`${lang}/SUMMARY.md`, 'utf8').split('\n')) {
		const group = groups.at(-1);
		const link = line.match(/^(?<indent>\s*)\* \[(?<label>.*)\]\((?<target>.*)\)$/)?.groups;

		if (line.startsWith('## ')) {
			groups.push({ label: groupLabel(line.slice(3).trim()), items: [] });
		} else if (line.startsWith('hidden: true')) {
			group.hidden = true;
		} else if (link) {
			const file = `${lang}/${link.target}`;
			let siblings = group.items;
			for (let depth = link.indent.length / 2; depth > 0; depth--) siblings = siblings.at(-1).items;
			siblings.push({ label: link.label, id: pageIdOf(file), file, items: [] });
		}
	}
	return groups;
}

export const nav = Object.fromEntries(Object.keys(LANGS).map((lang) => [lang, readNav(lang)]));
export const pages = Object.entries(nav).flatMap(([lang, groups]) =>
	groups.flatMap((group) => flatten(group.items).map((item) => ({ ...item, lang }))),
);

const pagesById = new Map(pages.map((page) => [page.id, page]));
export const hasPage = (id) => pagesById.has(id);

export function getPage(id, usedBy) {
	const page = pagesById.get(id);
	if (!page) throw new Error(`${usedBy}: page "${id}" does not exist`);
	return page;
}

export function pairLanguages() {
	const pairs = {};
	for (const { id } of pages.filter((page) => page.lang === 'en')) {
		const translated = TRANSLATED_PATHS[id];
		if (translated) getPage(translated, 'TRANSLATED_PATHS');
		const zh = translated ?? `zh/${id}`;
		if (!hasPage(zh)) continue;
		pairs[id] = zh;
		pairs[zh] = id;
	}
	return pairs;
}
