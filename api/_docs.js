import { readFileSync } from 'node:fs';
import path from 'node:path';

// written by scripts/content, shipped by vercel.json
const DOCS_FILE = path.join(process.cwd(), 'src/generated/docs.json');

export const { site, pages } = JSON.parse(readFileSync(DOCS_FILE, 'utf8'));

const pagesById = new Map(pages.map((page) => [page.id, page]));

export const linkTo = (page, anchor) => `${site}/${page.id}${anchor ? `#${anchor}` : ''}`;

/** { page, anchor }, or undefined. */
export function findPage(url) {
	if (typeof url !== 'string' || !URL.canParse(url, site)) return;
	const { origin, pathname, hash } = new URL(url, site);
	if (origin !== site) return;
	try {
		const id = decodeURI(pathname)
			.replace(/^\/|\/$/g, '')
			.replace(/\.md$/, '')
			.replace(/^index$/, '');
		const page = pagesById.get(id);
		return page && { page, anchor: decodeURIComponent(hash.slice(1)) };
	} catch {
		// broken % code in the URL
	}
}
