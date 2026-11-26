/** Korean VAT rate in percent. Kept as an integer so the math below stays exact. */
export const VAT_PERCENT = 10;

/** 'exclusive': amount is the supply value (VAT added on top). 'inclusive': amount already includes VAT. */
export type VatMode = 'exclusive' | 'inclusive';

/** VAT is truncated below 1 won, as on Korean tax invoices. */
export function computeVat(amount: number, mode: VatMode) {
	if (mode === 'exclusive') {
		const vat = Math.floor((amount * VAT_PERCENT) / 100);
		return { supply: amount, vat, total: amount + vat };
	}
	const vat = Math.floor((amount * VAT_PERCENT) / (100 + VAT_PERCENT));
	return { supply: amount - vat, vat, total: amount };
}

/** @param rate discount in percent */
export function computeDiscount(price: number, rate: number) {
	const saved = Math.round((price * rate) / 100);
	return { saved, final: price - saved };
}

/**
 * @param percent tip in percent
 * Per-person share is rounded up to whole won so the group never comes up short.
 */
export function computeTip(amount: number, percent: number, people: number) {
	const tip = Math.round((amount * percent) / 100);
	const total = amount + tip;
	return { tip, total, perPerson: Math.ceil(total / Math.max(people, 1)) };
}

/** 'of': a의 b%. 'ratio': a는 b의 몇 %. 'change': a → b 증감률(%). */
export type PercentMode = 'of' | 'ratio' | 'change';

/** Returns null when the result is undefined (division by zero). */
export function computePercent(mode: PercentMode, a: number, b: number): number | null {
	if (mode === 'of') return (a * b) / 100;
	if (mode === 'ratio') return b === 0 ? null : (a / b) * 100;
	return a === 0 ? null : ((b - a) / a) * 100;
}
