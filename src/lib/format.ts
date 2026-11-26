/** Rounds to whole won with thousands separators: 1234567.6 → "1,234,568". */
export function formatWon(n: number): string {
	return Math.round(n).toLocaleString('ko-KR');
}

/** Reads an amount in Korean units: 123450000 → "1억 2,345만 원". */
export function koreanWon(n: number): string {
	if (!n) return '';
	const eok = Math.floor(n / 1e8);
	const man = Math.floor((n % 1e8) / 1e4);
	const rest = n % 1e4;
	const parts: string[] = [];
	if (eok) parts.push(eok.toLocaleString('ko-KR') + '억');
	if (man) parts.push(man.toLocaleString('ko-KR') + '만');
	if (rest) parts.push(rest.toLocaleString('ko-KR'));
	return parts.join(' ') + ' 원';
}

/** Up to `digits` decimals with separators and a typographic minus: -1234.5 → "−1,234.5". */
export function formatDecimal(n: number, digits = 2): string {
	return n.toLocaleString('en-US', { maximumFractionDigits: digits }).replace('-', '−');
}
