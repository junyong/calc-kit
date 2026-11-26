import { describe, expect, it } from 'vitest';
import { cleanDigits, formatRadix, parseRadix } from './radix';

describe('radix', () => {
	it('keeps only digits valid for the base', () => {
		expect(cleanDigits('1A 2g', 16)).toBe('1a2');
		expect(cleanDigits('10201', 2)).toBe('1001');
		expect(cleanDigits('1,234', 10)).toBe('1234');
	});

	it('parses digits in each base', () => {
		expect(parseRadix('ff', 16)).toBe(255n);
		expect(parseRadix('777', 8)).toBe(511n);
		expect(parseRadix('1010', 2)).toBe(10n);
		expect(parseRadix('', 10)).toBeNull();
	});

	it('handles values beyond 2^53', () => {
		expect(parseRadix('ffffffffffffffff', 16)).toBe(18_446_744_073_709_551_615n);
	});

	it('formats with grouping per base', () => {
		expect(formatRadix(255n, 2)).toBe('1111 1111');
		expect(formatRadix(48879n, 16)).toBe('BEEF');
		expect(formatRadix(1_234_567n, 10)).toBe('1,234,567');
		expect(formatRadix(64n, 8)).toBe('100');
		expect(formatRadix(0n, 2)).toBe('0');
	});
});
