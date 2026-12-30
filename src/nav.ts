import data from '#src/generated/nav.json';

export type Item = { label: string; id: string; items: Item[] };
export type Group = { label: string; hidden?: boolean; items: Item[] };

const nav = data.nav as Record<string, Group[]>;

/** Page id -> same page in the other language. */
export const pairs = data.pairs as Record<string, string>;

export const groupsFor = (locale?: string) => nav[locale ?? 'en'];
export const visibleGroupsFor = (locale?: string) => groupsFor(locale).filter((group) => !group.hidden);

export const href = (id: string) => `/${id}`;
