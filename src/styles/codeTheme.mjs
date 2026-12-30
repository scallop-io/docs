const color = (foreground, scope) => ({ scope, settings: { foreground } });

export const codeTheme = {
	name: 'scallop',
	type: 'dark',
	colors: { 'editor.background': '#1d2531', 'editor.foreground': '#ebebeb' },
	settings: [
		color('#afafaf', ['comment', 'punctuation.definition.comment']),
		color('#88bcc8', ['keyword', 'storage', 'constant.language', 'variable.language']),
		color('#e8d997', ['entity.name.type', 'entity.name.class', 'support.type', 'support.class']),
		color('#7bbba7', ['string', 'punctuation.definition.string']),
		color('#f3bba7', ['constant.numeric']),
	],
};
