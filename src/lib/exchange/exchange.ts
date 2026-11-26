export type Currency = {
	code: string;
	name: string;
	/** Banks quote JPY and VND per 100 units; the rate the user enters follows that. */
	per: 1 | 100;
	/** Decimal places used for amounts in this currency. */
	decimals: number;
};

export const currencies: Currency[] = [
	{ code: 'USD', name: '미국 달러', per: 1, decimals: 2 },
	{ code: 'JPY', name: '일본 엔', per: 100, decimals: 0 },
	{ code: 'EUR', name: '유로', per: 1, decimals: 2 },
	{ code: 'CNY', name: '중국 위안', per: 1, decimals: 2 },
	{ code: 'GBP', name: '영국 파운드', per: 1, decimals: 2 },
	{ code: 'TWD', name: '대만 달러', per: 1, decimals: 0 },
	{ code: 'VND', name: '베트남 동', per: 100, decimals: 0 },
	{ code: 'THB', name: '태국 바트', per: 1, decimals: 2 }
];

export type Direction = 'toWon' | 'toForeign';

/**
 * @param rate won per `currency.per` units of the foreign currency
 * @returns the converted amount, or null when the rate is not usable
 */
export function convertCurrency(
	amount: number,
	rate: number,
	currency: Currency,
	direction: Direction
): number | null {
	if (!(rate > 0)) return null;
	return direction === 'toWon' ? (amount * rate) / currency.per : (amount * currency.per) / rate;
}
