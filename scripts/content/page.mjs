import { readFileSync } from 'node:fs';
import path from 'node:path';
import { publishImage, publishPdf } from '#scripts/content/assets.mjs';
import * as blocks from '#scripts/content/blocks.mjs';
import { CodeStore } from '#scripts/content/code.mjs';
import { SITE } from '#scripts/content/config.mjs';
import { addOldIds, convertExtraIds, removeExtraIds, splitSections } from '#scripts/content/headings.mjs';
import { createLinks } from '#scripts/content/links.mjs';
import { replaceAsync, unescapeHtml } from '#scripts/content/text.mjs';

// Order matters: images need the cards converted, links come last.
const STEPS = [
	blocks.convertHints,
	blocks.convertColumns,
	blocks.removeCodeWrappers,
	blocks.convertEmbeds,
	blocks.convertPageLinks,
	blocks.convertTabs,
	blocks.convertFiles,
	blocks.convertMath,
	blocks.convertCardTables,
	blocks.convertImages,
	convertExtraIds,
	(text, { links }) => links.resolveAll(text),
];

const CARD_PICTURE =
	/<a href="([^"]*\.gitbook\/assets\/[^"]+\.(?:png|jpe?g|svg|gif|webp))"[^>]*>[^<]*<\/a>/gi;

/** Search results cut longer text. */
const DESCRIPTION_LENGTH = { en: { min: 40, max: 155 }, zh: { min: 15, max: 80 } };

export async function convertPage(page) {
	const { file, lang, label: title } = page;
	const ctx = {
		page,
		file,
		lang,
		dir: path.dirname(file),
		links: createLinks(file),
		code: new CodeStore(),
	};

	const { lead, text } = readSource(file);
	const source = prepare(text, ctx);
	const markdown = await toMarkdown(source, ctx);

	let body = source;
	for (const step of STEPS) body = await step(body, ctx);
	const unknown = body.match(/{%.*/);
	if (unknown) throw new Error(`${file}: unknown GitBook block: ${unknown[0]}`);

	return {
		...page,
		title,
		lead,
		description: lead || describe(body, ctx) || `${title} | Scallop Docs`,
		body: ctx.code.restore(body),
		markdown: `# ${title}\n\n${lead && `${lead}\n\n`}${ctx.code.restore(removeExtraIds(markdown)).trim()}\n`,
		sections: splitSections(markdown, { lead, code: ctx.code }),
	};
}

function readSource(file) {
	const [, frontmatter = '', text] = readFileSync(file, 'utf8').match(
		/^(?:---\n([\s\S]*?)\n---\n)?([\s\S]*)$/,
	);
	return { lead: readDescription(frontmatter), text: text.replace(/^\s*# +.*\n?/, '') };
}

function readDescription(frontmatter) {
	const description = frontmatter.match(/^description: *(.*)$/m)?.[1] ?? '';
	if (!/^[>|]-?$/.test(description)) return description;
	// folded YAML: "description: >-", then indented lines
	const [, afterKey] = frontmatter.split(/^description:.*$/m);
	return afterKey
		.match(/^(\n +.*)+/)[0]
		.replace(/\s+/g, ' ')
		.trim();
}

function prepare(text, { page, code, dir }) {
	let result = code.takeBlocks(text); // first, so later steps cannot change code
	result = addOldIds(result, page.id);
	if (!result.trim()) result = listChildPages(page, dir);
	result = code.takeInline(result);
	return result
		.replace(/\uFFFD&#xDD17;/g, '🔗') // the GitBook export split this emoji
		.replace(/\\&#xNAN;/g, '')
		.replace(/<figcaption>(<p><\/p>)?<\/figcaption>/g, '');
}

/** GitBook lists the child pages when a parent page is empty. */
function listChildPages(page, dir) {
	const refs = page.items.map((child) => {
		const target = path.relative(dir, child.file);
		return `{% content-ref url="${target}" %}\n[${child.label}](${target})\n{% endcontent-ref %}`;
	});
	return refs.join('\n\n');
}

async function toMarkdown(source, { links, dir }) {
	const image = async (src, alt = '') => {
		const { src: url } = await publishImage(dir, src);
		return `![${alt}](${SITE}${url})`;
	};

	let text = source
		.replace(
			/{% file src="([^"]+)" %}/g,
			(_, src) => `[${path.basename(src)}](${SITE}${publishPdf(path.join(dir, src)).url})`,
		)
		.replace(/{% embed url="([^"]+)" %}/g, '<$1>')
		.replace(/{% tab title="([^"]*)" %}/g, '**$1**')
		.replace(/^{%.*?%}\n?/gm, '')
		.replace(/<source[^>]*>|<\/?(?:picture|figure)>/g, '');
	text = await replaceAsync(text, /<img src="([^"]+)"(?: alt="([^"]*)")?[^>]*>/g, (_, src, alt) =>
		image(src, alt),
	);
	text = await replaceAsync(text, CARD_PICTURE, (_, src) => image(src));
	return links
		.resolveAll(text)
		.replace(/\]\(\//g, `](${SITE}/`)
		.replace(/<a href="\//g, `<a href="${SITE}/`);
}

function describe(body, { code, lang }) {
	const { min, max } = DESCRIPTION_LENGTH[lang];
	const text = body
		.split(/\n\s*\n/)
		.map((paragraph) => plainText(code.restoreAsText(paragraph)))
		.find((paragraph) => paragraph.length > min && !paragraph.startsWith('#'));
	if (!text || text.length <= max) return text;
	return `${text.slice(0, max).replace(/\s\S*$/, '')}…`;
}

function plainText(markdown) {
	const text = markdown
		.replace(/<[^>]+>/g, '')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[*_\\]/g, '');
	return unescapeHtml(text).replace(/\s+/g, ' ').trim();
}
