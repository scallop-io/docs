// Plain word counting: fine for ~100 pages, not for thousands.
import { pages } from '#api/_docs.js';

const MAX_TERMS = 20;
const MAX_RESULTS = 8;
const HEADING_POINTS = 3;
const MAX_TEXT_POINTS = 3; // stops long sections from always winning

const sections = pages.flatMap((page) =>
	page.sections.map((section) => ({
		page,
		section,
		title: page.title.toLowerCase(),
		heading: section.heading.toLowerCase(),
		text: section.text.toLowerCase(),
	})),
);

/** Chinese has no spaces, so it is split into character pairs. */
function termsIn(query) {
	const words = query.toLowerCase().match(/\p{Script=Han}+|[[\p{L}\p{N}_]--\p{Script=Han}]+/gv) ?? [];
	const terms = words.flatMap((word) => {
		const isLongChinese = /\p{Script=Han}/u.test(word) && word.length > 2;
		return isLongChinese ? Array.from({ length: word.length - 1 }, (_, i) => word.slice(i, i + 2)) : word;
	});
	return [...new Set(terms)].slice(0, MAX_TERMS);
}

function rarity(term) {
	const matches = sections.filter(({ title, heading, text }) =>
		[title, heading, text].some((part) => part.includes(term)),
	);
	return Math.log(1 + sections.length / (matches.length || 1));
}

function points({ title, heading, text }, term) {
	const timesInText = text.split(term).length - 1;
	return (
		(title.includes(term) ? HEADING_POINTS : 0) +
		(heading.includes(term) ? HEADING_POINTS : 0) +
		Math.min(timesInText, MAX_TEXT_POINTS)
	);
}

/** Best first: [{ page, section }] */
export function search(query) {
	const terms = termsIn(query).map((term) => ({ term, weight: rarity(term) }));
	return sections
		.map((entry) => ({
			page: entry.page,
			section: entry.section,
			score: terms.reduce((sum, { term, weight }) => sum + weight * points(entry, term), 0),
		}))
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, MAX_RESULTS);
}
