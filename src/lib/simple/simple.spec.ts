import { describe, expect, it } from 'vitest';
import { computeDiscount, computePercent, computeTip, computeVat } from './simple';

describe('computeVat', () => {
	it('adds VAT to a supply value', () => {
		expect(computeVat(10_000, 'exclusive')).toEqual({ supply: 10_000, vat: 1_000, total: 11_000 });
	});

	it('extracts VAT from a total and keeps the parts summing to it', () => {
		expect(computeVat(11_000, 'inclusive')).toEqual({ supply: 10_000, vat: 1_000, total: 11_000 });
		// 10,000 / 11 = 909.09… → 909 won VAT
		expect(computeVat(10_000, 'inclusive')).toEqual({ supply: 9_091, vat: 909, total: 10_000 });
	});

	it('truncates VAT below 1 won', () => {
		expect(computeVat(12_345, 'exclusive').vat).toBe(1_234);
	});
});

describe('computeDiscount', () => {
	it('computes the saving and final price', () => {
		expect(computeDiscount(39_900, 30)).toEqual({ saved: 11_970, final: 27_930 });
		expect(computeDiscount(10_000, 100)).toEqual({ saved: 10_000, final: 0 });
	});
});

describe('computeTip', () => {
	it('splits the total and rounds each share up', () => {
		expect(computeTip(100_000, 10, 3)).toEqual({ tip: 10_000, total: 110_000, perPerson: 36_667 });
	});

	it('treats zero people as one', () => {
		expect(computeTip(10_000, 0, 0).perPerson).toBe(10_000);
	});
});

describe('computePercent', () => {
	it('computes a percentage of a value', () => {
		expect(computePercent('of', 250, 20)).toBe(50);
	});

	it('computes a ratio', () => {
		expect(computePercent('ratio', 30, 120)).toBe(25);
		expect(computePercent('ratio', 1, 0)).toBeNull();
	});

	it('computes the rate of change', () => {
		expect(computePercent('change', 80, 100)).toBe(25);
		expect(computePercent('change', 100, 80)).toBe(-20);
		expect(computePercent('change', 0, 5)).toBeNull();
	});
});
