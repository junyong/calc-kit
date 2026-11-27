import type { RouteId } from '$app/types';

export type Tool = {
	slug: string;
	name: string;
	desc: string;
	/** SVG path data on a 24×24 grid. */
	icon: string;
	/** Set once the calculator page exists; until then the home card is shown disabled. */
	route?: RouteId;
	/** Shown under 자주 쓰는 until the home screen has usage history. */
	pinned?: boolean;
};

export const tools: Tool[] = [
	{
		slug: 'calc',
		name: '일반 계산기',
		desc: '사칙연산 · 괄호 · 기록',
		icon: 'M7 4v6M4 7h6M14 7h6M5 15l4 4M9 15l-4 4M14 16h6M14 19h6',
		route: '/calc',
		pinned: true
	},
	{
		slug: 'loan',
		name: '대출',
		desc: '월 상환금 · 총 이자',
		icon: 'M3 10l9-6 9 6M5 10v9M19 10v9M9.5 10v9M14.5 10v9M3 21h18',
		route: '/loan',
		pinned: true
	},
	{
		slug: 'exchange',
		name: '환율',
		desc: '직접 입력한 환율로 환산',
		icon: 'M4 8h14l-4-4M20 16H6l4 4',
		route: '/exchange'
	},
	{
		slug: 'amount',
		name: '금액 읽기',
		desc: '숫자를 한글 금액으로',
		icon: 'M4 7h16M4 12h16M4 17h10',
		route: '/amount'
	},
	{
		slug: 'unit',
		name: '단위 변환',
		desc: '길이 · 무게 · 넓이 외',
		icon: 'M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4',
		route: '/unit'
	},
	{
		slug: 'discount',
		name: '할인',
		desc: '할인가 계산',
		icon: 'M3 12V4h8l9 9-8 8zM7.5 7.5h.01',
		route: '/discount'
	},
	{
		slug: 'percent',
		name: '퍼센트',
		desc: '증감률 · 비율',
		icon: 'M19 5L5 19M6.5 4a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM17.5 15a2.5 2.5 0 110 5 2.5 2.5 0 010-5z',
		route: '/percent'
	},
	{
		slug: 'date',
		name: '날짜',
		desc: 'D-Day · 기념일',
		icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
		route: '/date'
	},
	{
		slug: 'savings',
		name: '예적금',
		desc: '이자 계산',
		icon: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5',
		route: '/savings'
	},
	{
		slug: 'vat',
		name: '부가세',
		desc: 'VAT 계산',
		icon: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
		route: '/vat'
	},
	{
		slug: 'tip',
		name: '팁',
		desc: '팁 · 더치페이',
		icon: 'M8 8a3 3 0 106 0 3 3 0 00-6 0M3 20c0-3 2.5-5 6-5s6 2 6 5M16 11a2.5 2.5 0 100-5M18 15c2 .5 3 2 3 5',
		route: '/tip'
	}
];
