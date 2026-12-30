import assert from 'node:assert/strict';
import { test } from 'node:test';
import { convertCardTables, convertHints, convertTabs } from '#scripts/content/blocks.mjs';
import { CodeStore } from '#scripts/content/code.mjs';
import { addOldIds, convertExtraIds, splitSections } from '#scripts/content/headings.mjs';
import { createLinks } from '#scripts/content/links.mjs';
import { pageIdOf } from '#scripts/content/nav.mjs';

test('file paths become page ids', () => {
	assert.equal(pageIdOf('en/README.md'), '');
	assert.equal(pageIdOf('en/scallop-lend/lending/README.md'), 'scallop-lend/lending');
	assert.equal(pageIdOf('zh/token/vesca.md'), 'zh/token/vesca');
});

test('links between files become links between pages', () => {
	const { resolve } = createLinks('en/scallop-lend/start.md');
	assert.equal(resolve('../token/vesca.md#id-9857'), '/token/vesca#id-9857');
	assert.equal(resolve('https://scallop.io'), 'https://scallop.io');
	assert.throws(() => resolve('missing.md'), /does not exist/);
});

test('code is not changed by later steps', () => {
	const code = new CodeStore();
	const source = '```js\n{% hint %}\n```\nUse `{% tab %}`.';
	const stored = code.takeInline(code.takeBlocks(source));
	assert.doesNotMatch(stored, /{%/);
	assert.equal(code.restore(stored), source);
});

test('Move code gets the right language', () => {
	const code = new CodeStore();
	assert.match(code.restore(code.takeBlocks('```rust\npublic fun mint() {}\n```')), /^```move/);
});

test('code in a table cell has empty lines around it', () => {
	const code = new CodeStore();
	const cell = code.restore(code.takeBlocks('<td><pre><code>0x2</code></pre></td>'));
	assert.equal(cell, '<td>\n\n```text wrap\n0x2\n```\n\n</td>');
});

test('hints say what kind they are', () => {
	const html = convertHints('{% hint style="info" %}\nHi\n{% endhint %}', { lang: 'en' });
	assert.match(html, /^<div class="hint info" role="note" aria-label="[^"]+">\n\nHi\n\n<\/div>$/);
});

test('only the first tab is open', () => {
	const html = convertTabs(
		'{% tabs %}{% tab title="A" %}one{% endtab %}{% tab title="B" %}two{% endtab %}{% endtabs %}',
	);
	assert.equal(html.match(/aria-selected="true"/g).length, 1);
	assert.equal(html.match(/ hidden>/g).length, 1);
});

test('card tables hide the hidden columns', () => {
	const html = convertCardTables(
		'<table data-view="cards"><thead><tr><th></th><th data-hidden data-card-cover></th></tr></thead>' +
			'<tbody><tr><td>Text</td><td><a href="x.png">x.png</a></td></tr></tbody></table>',
	);
	assert.equal(
		html,
		'<div class="cards"><div class="card"><img src="x.png" alt=""><div><div>Text</div></div></div></div>',
	);
});

test('repeated section ids stay unique', () => {
	const html = convertExtraIds('## A <a href="#x" id="x"></a>\n## B <a href="#x" id="x"></a>');
	assert.equal(html, '## A<a id="x" class="anchor"></a>\n## B<a id="x-1" class="anchor"></a>');
});

test('sections keep the old GitBook ids', () => {
	const code = new CodeStore();
	const text = 'Intro\n\n## New <a href="#old" id="old"></a>\n\nText\n\n## Other\n\nMore\n';
	const sections = splitSections(addOldIds(text, 'no-such-page'), { lead: '', code });
	assert.deepEqual(
		sections.map(({ heading, anchor, text }) => [heading, anchor, text]),
		[
			['', '', 'Intro'],
			['New', 'old', 'Text'],
			['Other', 'other', 'More'],
		],
	);
});
