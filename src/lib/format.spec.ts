import { describe, expect, it } from 'vitest';
import { formatDecimal, formatWon, koreanWon } from './format';

describe('format', () => {
	it('rounds to whole won', () => {
		expect(formatWon(1_234_567.6)).toBe('1,234,568');
	});

	it('reads amounts in 억/만 units', () => {
		expect(koreanWon(123_450_000)).toBe('1억 2,345만 원');
		expect(koreanWon(100_000_000)).toBe('1억 원');
		expect(koreanWon(5_000)).toBe('5,000 원');
		expect(koreanWon(0)).toBe('');
	});

	it('formats decimals with a typographic minus', () => {
		expect(formatDecimal(-1234.567)).toBe('−1,234.57');
		expect(formatDecimal(12.5, 0)).toBe('13');
	});
});
