import path from 'node:path';
import { publishPdf } from '#scripts/content/assets.mjs';
import { getPage, pageIdOf } from '#scripts/content/nav.mjs';
import { escapeHtml, unescapeHtml } from '#scripts/content/text.mjs';

export function createLinks(file) {
	const dir = path.dirname(file);

	/** "../token/vesca.md#x" -> "/token/vesca#x" */
	const resolve = (escapedHref) => {
		const href = unescapeHtml(escapedHref);
		if (/^(https?:|mailto:|#|\/)/.test(href)) return href;

		const [target, anchor] = href.split('#');
		const fullPath = path.join(dir, decodeURI(target));
		if (fullPath.endsWith('.pdf')) return publishPdf(fullPath).url;
		if (fullPath.includes('.gitbook/assets')) return fullPath; // card pictures, converted later

		const { id } = getPage(pageIdOf(fullPath.replace(/\/$/, '')), file);
		return `/${id}${anchor ? `#${anchor}` : ''}`;
	};

	const resolveAll = (text) =>
		text
			.replace(/\]\(([^)\s]+)\)/g, (_, href) => `](${resolve(href)})`)
			.replace(/<a href="([^"]+)"/g, (_, href) => `<a href="${escapeHtml(resolve(href))}"`);

	return { resolve, resolveAll };
}
