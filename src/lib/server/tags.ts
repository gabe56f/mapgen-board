import type { RequestedTag, TagInfo } from '#lib/types.ts';
import descriptions from './tags.json' with { type: 'json' };

const known = new Map(Object.entries(descriptions));

export function describeTags(names: string[]): TagInfo[] {
	return [...new Set(names)].map((name) => ({ name, description: known.get(name) ?? null }));
}

/** Prompt tags starting with "-" are ones the map should avoid. */
export function describeRequestedTags(names: string[]): RequestedTag[] {
	return [...new Set(names)].map((raw) => {
		const avoid = raw.startsWith('-');
		const name = avoid ? raw.slice(1) : raw;
		return { name, avoid, description: known.get(name) ?? null };
	});
}
