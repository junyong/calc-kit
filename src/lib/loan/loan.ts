/** 원리금균등 · 원금균등 · 만기일시 */
export type Method = 'equal' | 'principal' | 'bullet';

export type LoanResult = {
	/** Monthly payment; for 원금균등 this is the first (largest) month. */
	monthly: number;
	interest: number;
	total: number;
};

/**
 * @param principal loan amount in won
 * @param annualRate annual interest rate in percent (4.5 means 4.5%)
 * @param years repayment period in years
 */
export function computeLoan(
	principal: number,
	annualRate: number,
	years: number,
	method: Method
): LoanResult {
	const r = annualRate / 100 / 12;
	const n = years * 12;
	if (principal <= 0 || n <= 0) return { monthly: 0, interest: 0, total: principal };

	let monthly: number;
	let interest: number;
	if (method === 'equal') {
		monthly = r === 0 ? principal / n : (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1);
		interest = monthly * n - principal;
	} else if (method === 'principal') {
		monthly = principal / n + principal * r;
		interest = (r * principal * (n + 1)) / 2;
	} else {
		monthly = principal * r;
		interest = principal * r * n;
	}
	return { monthly, interest, total: principal + interest };
}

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
