/** 'deposit': 예금 (one lump sum). 'installment': 적금 (the same amount every month). */
export type SavingsKind = 'deposit' | 'installment';

/** Interest income tax in per mille: 일반과세 15.4%, 세금우대 9.5%, 비과세 0%. */
export const TAX_PER_MILLE = { normal: 154, preferential: 95, exempt: 0 } as const;
export type TaxType = keyof typeof TAX_PER_MILLE;

export type SavingsInput = {
	kind: SavingsKind;
	/** Deposit amount, or the monthly payment for an installment account. */
	amount: number;
	/** Annual rate in percent. */
	rate: number;
	months: number;
	/** Monthly compounding instead of simple interest. */
	compound: boolean;
	tax: TaxType;
};

/** Interest and tax are truncated below 1 won. */
export function computeSavings({ kind, amount, rate, months, compound, tax }: SavingsInput) {
	const i = rate / 100 / 12;
	const principal = kind === 'deposit' ? amount : amount * months;

	let interest: number;
	if (kind === 'deposit') {
		interest = compound ? amount * ((1 + i) ** months - 1) : amount * i * months;
	} else if (compound) {
		// Payment k (made at the start of month k) compounds for months − k + 1 months.
		interest = i === 0 ? 0 : amount * (((1 + i) * ((1 + i) ** months - 1)) / i - months);
	} else {
		// Payment k earns simple interest for months − k + 1 months: 1 + 2 + … + months.
		interest = amount * i * ((months * (months + 1)) / 2);
	}
	interest = Math.floor(interest + 1e-6);
	const taxAmount = Math.floor((interest * TAX_PER_MILLE[tax]) / 1000);
	return { principal, interest, tax: taxAmount, payout: principal + interest - taxAmount };
}
