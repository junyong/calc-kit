/**
 * How often each calculator is opened from the home screen, kept on this device only.
 * The home screen uses it to fill the "자주 쓰는" section.
 */

const USAGE_KEY = 'tools.usage';

export type Usage = Record<string, number>;

export function loadUsage(): Usage {
	try {
		return JSON.parse(localStorage.getItem(USAGE_KEY) ?? '{}') as Usage;
	} catch {
		// Storage can be unavailable (private mode); fall back to the defaults.
		return {};
	}
}

export function recordUse(slug: string) {
	const usage = loadUsage();
	usage[slug] = (usage[slug] ?? 0) + 1;
	try {
		localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
	} catch {
		// See loadUsage.
	}
}

/**
 * The `limit` most-opened items; ties keep list order. Unused slots are filled
 * with `fallback` items so the section is never empty on a first visit.
 */
export function pickFrequent<T extends { slug: string }>(
	items: T[],
	usage: Usage,
	fallback: T[],
	limit: number
): T[] {
	const used = items
		.filter((t) => (usage[t.slug] ?? 0) > 0)
		.sort((a, b) => usage[b.slug] - usage[a.slug]);
	const picked = used.slice(0, limit);
	for (const t of fallback) {
		if (picked.length >= limit) break;
		if (!picked.includes(t)) picked.push(t);
	}
	return picked;
}
