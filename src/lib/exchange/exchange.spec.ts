import { describe, expect, it } from 'vitest';
import { convertCurrency, currencies } from './exchange';

const usd = currencies[0];
const jpy = currencies[1];

describe('convertCurrency', () => {
	it('converts foreign money to won', () => {
		expect(convertCurrency(100, 1345.5, usd, 'toWon')).toBeCloseTo(134_550);
	});

	it('converts won to foreign money', () => {
		expect(convertCurrency(134_550, 1345.5, usd, 'toForeign')).toBeCloseTo(100);
	});

	it('reads JPY rates per 100 yen', () => {
		expect(convertCurrency(10_000, 905, jpy, 'toWon')).toBeCloseTo(90_500);
		expect(convertCurrency(90_500, 905, jpy, 'toForeign')).toBeCloseTo(10_000);
	});

	it('returns null without a positive rate', () => {
		expect(convertCurrency(100, 0, usd, 'toWon')).toBeNull();
		expect(convertCurrency(100, NaN, usd, 'toForeign')).toBeNull();
	});
});
