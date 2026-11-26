import { describe, expect, it } from 'vitest';
import { computeSavings } from './savings';

describe('computeSavings', () => {
	it('computes a simple-interest deposit with 15.4% tax', () => {
		expect(
			computeSavings({
				kind: 'deposit',
				amount: 10_000_000,
				rate: 3,
				months: 12,
				compound: false,
				tax: 'normal'
			})
		).toEqual({ principal: 10_000_000, interest: 300_000, tax: 46_200, payout: 10_253_800 });
	});

	it('computes a monthly-compounded deposit', () => {
		const r = computeSavings({
			kind: 'deposit',
			amount: 10_000_000,
			rate: 3,
			months: 12,
			compound: true,
			tax: 'exempt'
		});
		expect(r.interest).toBe(304_159);
		expect(r.tax).toBe(0);
	});

	it('computes a simple-interest installment account', () => {
		// 1,000,000 × 0.25% × (1 + 2 + … + 12)
		const r = computeSavings({
			kind: 'installment',
			amount: 1_000_000,
			rate: 3,
			months: 12,
			compound: false,
			tax: 'preferential'
		});
		expect(r).toEqual({
			principal: 12_000_000,
			interest: 195_000,
			tax: 18_525,
			payout: 12_176_475
		});
	});

	it('computes a monthly-compounded installment account', () => {
		const r = computeSavings({
			kind: 'installment',
			amount: 1_000_000,
			rate: 3,
			months: 12,
			compound: true,
			tax: 'exempt'
		});
		// Σ 1,000,000 × (1.0025^k − 1) for k = 1…12
		expect(r.interest).toBe(196_798);
	});

	it('returns no interest at a zero rate', () => {
		const r = computeSavings({
			kind: 'installment',
			amount: 100_000,
			rate: 0,
			months: 6,
			compound: true,
			tax: 'normal'
		});
		expect(r).toEqual({ principal: 600_000, interest: 0, tax: 0, payout: 600_000 });
	});
});
