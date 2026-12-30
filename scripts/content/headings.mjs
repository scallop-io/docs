// Keeps old GitBook #links working. Extra ids look like: ### Title <a href="#x" id="x"></a>
import GithubSlugger from 'github-slugger';
import { ANCHORS } from '#scripts/content/config.mjs';
import { unescapeHtml } from '#scripts/content/text.mjs';

const EXTRA_ID = / *<a href="#[^"]*" id="([^"]+)"><\/a>/g;

export function addOldIds(text, pageId) {
	const timesSeen = {};
	return text.replace(/^#{2,6} +(.*\S)/gm, (line, heading) => {
		const index = timesSeen[heading] ?? 0;
		timesSeen[heading] = index + 1;
		const id = ANCHORS[pageId]?.[heading]?.[index];
		return id ? `${line} <a href="#${id}" id="${id}"></a>` : line;
	});
}

export const removeExtraIds = (text) => text.replace(EXTRA_ID, '');

export function convertExtraIds(text) {
	const seen = new Set();
	return text.replace(EXTRA_ID, (_, id) => {
		const uniqueId = seen.has(id) ? `${id}-1` : id; // same as GitBook
		seen.add(uniqueId);
		return `<a id="${uniqueId}" class="anchor"></a>`;
	});
}

/** Returns [{ level, heading, anchor, text }]. */
export function splitSections(markdown, { lead, code }) {
	const slugger = new GithubSlugger();
	const [intro, ...parts] = markdown.split(/^(?=#{2,6} )/m);

	const sections = parts.map((part) => {
		const [firstLine, ...otherLines] = part.split('\n');
		const [, marks, title] = firstLine.match(/^(#+) +(.*)/);
		const heading = headingText(code.restore(removeExtraIds(title)));
		const slug = slugger.slug(heading); // always call it: it counts repeats
		const oldId = title.match(/ id="([^"]+)"><\/a>/)?.[1];
		return {
			level: marks.length,
			heading,
			anchor: oldId ?? slug,
			text: code.restore(otherLines.join('\n')).trim(),
		};
	});
	const introText = [lead, code.restore(intro).trim()].filter(Boolean).join('\n\n');
	return introText ? [{ level: 1, heading: '', anchor: '', text: introText }, ...sections] : sections;
}

/** "[`Fee`](/fee) **rate**" -> "Fee rate" */
const headingText = (markdown) =>
	unescapeHtml(markdown.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]*>|[*`\\]/g, '')).trim();
