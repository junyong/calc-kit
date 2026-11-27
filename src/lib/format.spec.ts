import { describe, expect, it } from 'vitest';
import { formatDecimal, formatWon, hangulAmount, koreanAmount, koreanWon } from './format';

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

	it('reads 조 and beyond, exactly for long digit strings', () => {
		expect(koreanWon(4_440_150_000_000)).toBe('4조 4,401억 5,000만 원');
		expect(koreanAmount('12345678901234567890')).toBe('1,234경 5,678조 9,012억 3,456만 7,890');
		expect(koreanAmount('000')).toBe('');
	});

	it('spells amounts in Hangul', () => {
		expect(hangulAmount(123_456_789)).toBe('일억 이천삼백사십오만 육천칠백팔십구');
		expect(hangulAmount(110_000)).toBe('십일만');
		expect(hangulAmount(1_0000_0000)).toBe('일억');
		expect(hangulAmount(1_010)).toBe('천십');
	});

	it('formats decimals with a typographic minus', () => {
		expect(formatDecimal(-1234.567)).toBe('−1,234.57');
		expect(formatDecimal(12.5, 0)).toBe('13');
	});
});
