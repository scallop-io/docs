// Used by the site and by scripts/content, so keep it free of imports.
export const flatten = <T extends { items: T[] }>(items: T[]): T[] =>
	items.flatMap((item) => [item, ...flatten(item.items)]);
