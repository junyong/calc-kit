import { describe, expect, it } from 'vitest';
import { addYears, dDayLabel, formatDate, milestones, parseDate, toIso, ymdBetween } from './date';

const d = (iso: string) => {
	const day = parseDate(iso);
	if (day === null) throw new Error(`invalid date ${iso}`);
	return day;
};

describe('parse and format', () => {
	it('round-trips ISO dates', () => {
		expect(toIso(d('2026-11-26'))).toBe('2026-11-26');
		expect(formatDate(d('2026-11-26'))).toBe('2026. 11. 26. (목)');
	});

	it('rejects impossible dates', () => {
		expect(parseDate('2026-02-30')).toBeNull();
		expect(parseDate('')).toBeNull();
	});
});

describe('differences', () => {
	it('labels D-Day', () => {
		expect(dDayLabel(d('2026-12-25'), d('2026-11-26'))).toBe('D-29');
		expect(dDayLabel(d('2026-11-26'), d('2026-11-26'))).toBe('D-Day');
		expect(dDayLabel(d('2026-11-20'), d('2026-11-26'))).toBe('D+6');
	});

	it('counts days across a leap day', () => {
		expect(d('2028-03-01') - d('2028-02-01')).toBe(29);
	});

	it('splits a span into years, months and days', () => {
		expect(ymdBetween(d('2024-01-31'), d('2026-03-01'))).toEqual({ years: 2, months: 1, days: 1 });
		expect(ymdBetween(d('2026-11-26'), d('2026-11-26'))).toEqual({ years: 0, months: 0, days: 0 });
	});
});

describe('anniversaries', () => {
	it('counts the start date as day 1', () => {
		const list = milestones(d('2026-01-01'));
		expect(toIso(list[0].day)).toBe('2026-04-10');
		expect(list[0].label).toBe('100일');
	});

	it('keeps Feb 29 anniversaries in February', () => {
		expect(toIso(addYears(d('2028-02-29'), 1))).toBe('2029-02-28');
	});
});
