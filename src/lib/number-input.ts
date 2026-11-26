/**
 * Helpers for numeric text fields. A field's value is kept as a "raw" string
 * ("1234.5", "" while empty) so that partial input such as "3." survives.
 */

/** Cleans typed text into a raw value. `decimals` 0 means integers only. */
export function sanitize(
	text: string,
	decimals: number,
	maxIntDigits: number,
	allowNegative = false
): string {
	const sign = allowNegative && /^\s*[-−]/.test(text) ? '-' : '';
	return sign + sanitizeUnsigned(text, decimals, maxIntDigits);
}

function sanitizeUnsigned(text: string, decimals: number, maxIntDigits: number): string {
	const cleaned = text.replace(decimals === 0 ? /\D/g : /[^\d.]/g, '');
	const [whole = '', ...rest] = cleaned.split('.');
	let int = whole.slice(0, maxIntDigits).replace(/^0+(?=\d)/, '');
	if (decimals === 0 || rest.length === 0) return int;
	if (int === '') int = '0';
	return `${int}.${rest.join('').slice(0, decimals)}`;
}

/** Adds thousands separators to a raw value: "1234567.5" → "1,234,567.5". */
export function display(raw: string): string {
	const [int, frac] = raw.split('.');
	const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
	return frac === undefined ? grouped : `${grouped}.${frac}`;
}

/** Caret index in `formatted` after the same number of digits/points as `before`. */
export function caretAfter(formatted: string, before: string): number {
	const count = before.replace(/[^\d.\-−]/g, '').length;
	let i = 0;
	for (let seen = 0; i < formatted.length && seen < count; i++) {
		if (/[\d.-]/.test(formatted[i])) seen++;
	}
	return i;
}

/** Adds `delta` to a raw value, clamped to [min, max] and rounded to `decimals`. */
export function stepRaw(
	raw: string,
	delta: number,
	min: number,
	max: number,
	decimals: number
): string {
	const factor = 10 ** decimals;
	const next = Math.min(Math.max((parseFloat(raw) || 0) + delta, min), max);
	return String(Math.round(next * factor) / factor);
}
