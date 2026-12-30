import { unescapeHtml } from '#scripts/content/text.mjs';

const PLACEHOLDER = /\uE000(\d+)\uE000/g; // private-use character, never in the docs
const MOVE_CODE = /^\s*(module \w+::|(public )?(entry )?fun )/m;

const fence = (language, code) => `\`\`\`${language}\n${code}\n\`\`\``;
/** <strong> here is a GitBook editor leftover. */
const htmlToCode = (html) => unescapeHtml(html.replace(/<\/?[a-z][^>]*>/g, ''));

export class CodeStore {
	#blocks = [];

	#keep(code) {
		// the source labels Move as Typescript or Rust
		if (MOVE_CODE.test(code)) code = code.replace(/^(\s*```)(typescript|tsx|jsx|rust)/, '$1move');
		return `\uE000${this.#blocks.push(code) - 1}\uE000`;
	}

	takeBlocks(text) {
		return (
			text
				// without empty lines, the ``` marks show as text
				.replace(
					/<td>\s*<pre[^>]*><code>([\s\S]*?)<\/code><\/pre>\s*<\/td>/g,
					(_, html) => `<td>\n\n${this.#keep(fence('text wrap', htmlToCode(html).trim()))}\n\n</td>`,
				)
				.replace(
					/<pre[^>]*><code(?: class="lang-(\w+)")?>([\s\S]*?)<\/code><\/pre>/g,
					(_, language = 'typescript', html) => this.#keep(fence(language, htmlToCode(html).trimEnd())),
				)
				.replace(/^([ \t]*)```[\s\S]*?^\1```[ \t]*$/gm, (block) =>
					this.#keep(block.replace(/```url/, '```text')),
				)
		);
	}

	takeInline(text) {
		return text.replace(/`[^`\n]+`/g, (code) => this.#keep(code));
	}

	restore(text) {
		return text.replace(PLACEHOLDER, (_, index) => this.#blocks[index]);
	}

	/** Inline code without its marks, no code blocks. */
	restoreAsText(text) {
		return text.replace(PLACEHOLDER, (_, index) => {
			const code = this.#blocks[index];
			return /^\s*```/.test(code) ? '' : code.replace(/`/g, '');
		});
	}
}
