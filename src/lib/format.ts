/** Rounds to whole won with thousands separators: 1234567.6 → "1,234,568". */
export function formatWon(n: number): string {
	return Math.round(n).toLocaleString('ko-KR');
}

const UNITS = ['', '만', '억', '조', '경', '해'];
const DIGIT_WORDS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const PLACE_WORDS = ['천', '백', '십', ''];

/** Splits a whole number into 4-digit groups, highest first, each paired with its unit. */
function groups(value: number | string): { n: string; unit: string }[] {
	const digits = (typeof value === 'number' ? Math.floor(value).toFixed(0) : value).replace(
		/^0+/,
		''
	);
	const out: { n: string; unit: string }[] = [];
	for (let end = digits.length, i = 0; end > 0; end -= 4, i++) {
		out.unshift({ n: digits.slice(Math.max(0, end - 4), end), unit: UNITS[i] ?? '' });
	}
	return out.filter((g) => Number(g.n) > 0);
}

/**
 * Reads a whole number in Korean units: 123456789 → "1억 2,345만 6,789".
 * Takes a digit string too, so numbers beyond 2^53 stay exact.
 */
export function koreanAmount(value: number | string): string {
	return groups(value)
		.map((g) => Number(g.n).toLocaleString('ko-KR') + g.unit)
		.join(' ');
}

/** Reads an amount in Korean units: 123450000 → "1억 2,345만 원". */
export function koreanWon(n: number): string {
	const text = koreanAmount(n);
	return text && `${text} 원`;
}

/** Spells a whole number in Hangul, as on cheques: 123456789 → "일억 이천삼백사십오만 육천칠백팔십구". */
export function hangulAmount(value: number | string): string {
	return groups(value)
		.map((g) => {
			const padded = g.n.padStart(4, '0');
			let word = '';
			for (let i = 0; i < 4; i++) {
				const d = Number(padded[i]);
				if (d === 0) continue;
				// "십", "백", "천" drop a leading 일; a lone 1 before a big unit keeps it ("일억").
				word += (d === 1 && i < 3 ? '' : DIGIT_WORDS[d]) + PLACE_WORDS[i];
			}
			return word + g.unit;
		})
		.join(' ');
}

/** Up to `digits` decimals with separators and a typographic minus: -1234.5 → "−1,234.5". */
export function formatDecimal(n: number, digits = 2): string {
	return n.toLocaleString('en-US', { maximumFractionDigits: digits }).replace('-', '−');
}
