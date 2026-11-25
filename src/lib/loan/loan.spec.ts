import { describe, expect, it } from 'vitest';
import { computeLoan, formatWon, koreanWon } from './loan';

describe('computeLoan', () => {
	it('computes 원리금균등 (level payment)', () => {
		const r = computeLoan(100_000_000, 4.5, 30, 'equal');
		expect(Math.round(r.monthly)).toBe(506_685);
		expect(Math.round(r.total)).toBe(Math.round(r.monthly * 360));
	});

	it('handles a zero rate', () => {
		const r = computeLoan(12_000_000, 0, 1, 'equal');
		expect(r.monthly).toBe(1_000_000);
		expect(r.interest).toBe(0);
	});

	it('computes 원금균등 (level principal)', () => {
		const r = computeLoan(12_000_000, 12, 1, 'principal');
		// first month: 1,000,000 principal + 1% of 12,000,000 interest
		expect(r.monthly).toBeCloseTo(1_120_000);
		// interest on 12M, 11M, …, 1M at 1% each month
		expect(r.interest).toBeCloseTo(780_000);
	});

	it('computes 만기일시 (bullet)', () => {
		const r = computeLoan(100_000_000, 6, 2, 'bullet');
		expect(r.monthly).toBeCloseTo(500_000);
		expect(r.interest).toBeCloseTo(12_000_000);
		expect(r.total).toBeCloseTo(112_000_000);
	});

	it('returns zeros when amount or period is missing', () => {
		expect(computeLoan(0, 4.5, 30, 'equal').monthly).toBe(0);
		expect(computeLoan(1_000_000, 4.5, 0, 'equal')).toEqual({
			monthly: 0,
			interest: 0,
			total: 1_000_000
		});
	});
});

describe('formatting', () => {
	it('rounds to whole won', () => {
		expect(formatWon(1_234_567.6)).toBe('1,234,568');
	});

	it('reads amounts in 억/만 units', () => {
		expect(koreanWon(123_450_000)).toBe('1억 2,345만 원');
		expect(koreanWon(100_000_000)).toBe('1억 원');
		expect(koreanWon(5_000)).toBe('5,000 원');
		expect(koreanWon(0)).toBe('');
	});
});
