// Never edit the output by hand.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { cleanAssets } from '#scripts/content/assets.mjs';
import { OUTPUT, SITE } from '#scripts/content/config.mjs';
import { readLastUpdated } from '#scripts/content/lastUpdated.mjs';
import { nav, pages, pairLanguages } from '#scripts/content/nav.mjs';
import { convertPage } from '#scripts/content/page.mjs';

function write(file, text) {
	mkdirSync(path.dirname(file), { recursive: true });
	writeFileSync(file, text);
}

function resetOutput() {
	rmSync(OUTPUT.pages, { recursive: true, force: true });
	rmSync(OUTPUT.generated, { recursive: true, force: true });
	if (existsSync(OUTPUT.public)) {
		for (const name of readdirSync(OUTPUT.public)) {
			// public/img is a cache with hashed names
			if (name !== 'img') rmSync(path.join(OUTPUT.public, name), { recursive: true });
		}
	}
	cpSync('static', OUTPUT.public, { recursive: true });
}

const fileNameOf = (page) => `${page.id || 'index'}.md`;

/** JSON strings are valid YAML. */
function starlightPage(page, lastUpdated) {
	const frontmatter = {
		title: page.title,
		description: page.description,
		...(page.lead && { lead: page.lead }),
		file: page.file,
		sidebar: { label: page.label },
	};
	const lines = Object.entries(frontmatter).map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
	if (lastUpdated) lines.push(`lastUpdated: ${lastUpdated}`); // no quotes: must be a YAML date
	return `---\n${lines.join('\n')}\n---\n\n${page.body}`;
}

function markdownCopy(page) {
	const note = `> All pages: [llms.txt](${SITE}/llms.txt). AI apps can search these docs with the [MCP server](${SITE}/mcp).`;
	return `${note}\n\n${page.markdown}`;
}

/** See https://llmstxt.org */
function llmsTxt(allPages) {
	const list = (lang) =>
		allPages
			.filter((page) => page.lang === lang)
			.map((page) => `- [${page.title}](${SITE}/${fileNameOf(page)}): ${page.description}`)
			.join('\n');
	return `# Scallop Docs

> Scallop is a money market on Sui.

All pages in one file: ${SITE}/llms-full.txt
MCP server: ${SITE}/mcp

## English

${list('en')}

## 繁體中文

${list('zh')}
`;
}

resetOutput();
const lastUpdated = readLastUpdated();
const converted = await Promise.all(pages.map(convertPage));

for (const page of converted) {
	write(`${OUTPUT.pages}/${fileNameOf(page)}`, starlightPage(page, lastUpdated.get(page.file)));
	write(`${OUTPUT.public}/${fileNameOf(page)}`, markdownCopy(page));
}

write(`${OUTPUT.generated}/nav.json`, JSON.stringify({ nav, pairs: pairLanguages() }, null, 1));
const mcpPages = converted.map(({ id, title, sections }) => ({ id, title, sections }));
write(`${OUTPUT.generated}/docs.json`, JSON.stringify({ site: SITE, pages: mcpPages }));

write(`${OUTPUT.public}/llms.txt`, llmsTxt(converted));
write(
	`${OUTPUT.public}/llms-full.txt`,
	converted.map((page) => `Source: ${SITE}/${page.id}\n\n${page.markdown}`).join('\n---\n\n'),
);
write(`${OUTPUT.public}/robots.txt`, `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

const assets = await cleanAssets();
console.log(`${converted.length} pages, ${assets.images} images, ${assets.pdfs} PDFs`);
