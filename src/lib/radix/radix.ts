export type Radix = 2 | 8 | 10 | 16;

const DIGITS = '0123456789abcdef';

/** Removes characters that are not digits of `radix`, plus spaces and separators. */
export function cleanDigits(text: string, radix: Radix): string {
	const allowed = DIGITS.slice(0, radix);
	return [...text.toLowerCase()].filter((c) => allowed.includes(c)).join('');
}

/** Parses digits of `radix` into a BigInt (no size limit), or null when empty. */
export function parseRadix(digits: string, radix: Radix): bigint | null {
	if (digits === '') return null;
	const base = BigInt(radix);
	let n = 0n;
	for (const c of digits) n = n * base + BigInt(DIGITS.indexOf(c));
	return n;
}

/** Groups digits from the right: ("101101", 4, " ") → "10 1101". */
export function group(digits: string, size: number, sep: string): string {
	const re = new RegExp(`\\B(?=(.{${size}})+$)`, 'g');
	return digits.replace(re, sep);
}

/** Human-readable form of `n` in `radix`. */
export function formatRadix(n: bigint, radix: Radix): string {
	const s = n.toString(radix);
	if (radix === 2) return group(s, 4, ' ');
	if (radix === 16) return group(s.toUpperCase(), 4, ' ');
	if (radix === 10) return group(s, 3, ',');
	return s;
}
