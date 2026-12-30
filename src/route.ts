import { defineRouteMiddleware, type StarlightRouteData } from '@astrojs/starlight/route-data';
import { flatten } from '#src/flatten.ts';
import { href, type Item, pairs, visibleGroupsFor } from '#src/nav.ts';

export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	route.pagination = paginationFor(route);

	// Starlight pairs languages by path, but ours can differ.
	const isReplaced = ({ tag, attrs }: (typeof route.head)[number]) =>
		tag === 'link' && ['alternate', 'sitemap'].includes(String(attrs?.rel));
	route.head = [
		...route.head.filter((entry) => !isReplaced(entry)),
		...linksFor(route, context.site).map((attrs) => ({ tag: 'link' as const, attrs, content: '' })),
	];
});

function paginationFor({ id, locale }: StarlightRouteData): StarlightRouteData['pagination'] {
	const pages = visibleGroupsFor(locale).flatMap((group) => flatten(group.items));
	const index = pages.findIndex((page) => page.id === id);
	if (index < 0) return { prev: undefined, next: undefined };

	const link = (page?: Item) =>
		page && {
			type: 'link' as const,
			label: page.label,
			href: href(page.id),
			isCurrent: false,
			badge: undefined,
			attrs: {},
		};
	return { prev: link(pages[index - 1]), next: link(pages[index + 1]) };
}

function linksFor({ id, locale }: StarlightRouteData, site?: URL): Record<string, string>[] {
	if (id === '404') return [];
	const url = (id: string) => new URL(href(id), site).href;
	const links: Record<string, string>[] = [
		{ rel: 'sitemap', href: '/sitemap.xml' },
		{ rel: 'alternate', href: `${url(id || 'index')}.md`, type: 'text/markdown' },
	];

	const otherId = pairs[id];
	if (otherId === undefined) return links;
	const [en, zh] = locale === 'zh' ? [otherId, id] : [id, otherId];
	return [
		...links,
		{ rel: 'alternate', href: url(en), hreflang: 'en' },
		{ rel: 'alternate', href: url(zh), hreflang: 'zh-TW' },
		{ rel: 'alternate', href: url(en), hreflang: 'x-default' },
	];
}
