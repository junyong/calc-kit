/**
 * Calendar math on whole days. Dates are "day numbers" (days since 1970-01-01, UTC)
 * so time zones and daylight saving never shift a result.
 */

const DAY_MS = 86_400_000;
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** "2026-11-26" → day number, or null when invalid. */
export function parseDate(iso: string): number | null {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
	if (!m) return null;
	const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
	const t = Date.UTC(y, mo - 1, d);
	const back = new Date(t);
	if (back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
	return t / DAY_MS;
}

/** Day number → "2026-11-26" (the value format of <input type="date">). */
export function toIso(day: number): string {
	return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/** Day number → "2026. 11. 26. (목)". */
export function formatDate(day: number): string {
	const d = new Date(day * DAY_MS);
	return `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}. (${WEEKDAYS[d.getUTCDay()]})`;
}

/** Today in the viewer's local time zone, as a day number. */
export function today(): number {
	const now = new Date();
	return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS;
}

/** "D-3" before the target, "D-Day" on it, "D+3" after it. */
export function dDayLabel(target: number, from: number): string {
	const diff = target - from;
	return diff === 0 ? 'D-Day' : diff > 0 ? `D-${diff}` : `D+${-diff}`;
}

/** Same month and day `years` later; Feb 29 falls back to Feb 28. */
export function addYears(day: number, years: number): number {
	return addMonths(day, years * 12);
}

/** Same day `months` later, clamped to the end of a shorter month. */
function addMonths(day: number, months: number): number {
	const d = new Date(day * DAY_MS);
	const total = d.getUTCMonth() + months;
	const y = d.getUTCFullYear() + Math.floor(total / 12);
	const m = ((total % 12) + 12) % 12;
	const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
	return Date.UTC(y, m, Math.min(d.getUTCDate(), lastDay)) / DAY_MS;
}

/** Calendar difference from `start` to `end` (end ≥ start) in years, months and days. */
export function ymdBetween(start: number, end: number) {
	const a = new Date(start * DAY_MS);
	const b = new Date(end * DAY_MS);
	let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
	if (addMonths(start, months) > end) months -= 1;
	return {
		years: Math.floor(months / 12),
		months: months % 12,
		days: end - addMonths(start, months)
	};
}

export type Milestone = { label: string; day: number };

/**
 * Korean-style anniversaries: the start date counts as day 1,
 * so "100일" is 99 days after the start.
 */
export function milestones(start: number): Milestone[] {
	const byDays = [100, 200, 300, 500, 1000, 2000, 3000].map((n) => ({
		label: `${n.toLocaleString('ko-KR')}일`,
		day: start + n - 1
	}));
	const byYears = [1, 2, 3, 5, 10].map((n) => ({ label: `${n}주년`, day: addYears(start, n) }));
	return [...byDays, ...byYears].sort((x, y) => x.day - y.day);
}
