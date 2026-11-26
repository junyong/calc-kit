/**
 * Unit tables. Linear units carry `factor`: how many base units one unit equals.
 * Temperature is affine, so it uses explicit conversions to and from Celsius.
 */

export type Unit = {
	id: string;
	name: string;
	symbol: string;
	factor?: number;
	toBase?: (v: number) => number;
	fromBase?: (v: number) => number;
};

export type Category = { id: string; name: string; units: Unit[] };

const u = (id: string, name: string, symbol: string, factor: number): Unit => ({
	id,
	name,
	symbol,
	factor
});

export const categories: Category[] = [
	{
		id: 'length',
		name: '길이',
		units: [
			u('mm', '밀리미터', 'mm', 0.001),
			u('cm', '센티미터', 'cm', 0.01),
			u('m', '미터', 'm', 1),
			u('km', '킬로미터', 'km', 1000),
			u('in', '인치', 'in', 0.0254),
			u('ft', '피트', 'ft', 0.3048),
			u('yd', '야드', 'yd', 0.9144),
			u('mi', '마일', 'mi', 1609.344),
			u('ja', '자(척)', '자', 10 / 33),
			u('ri', '리', '리', 12_960 / 33)
		]
	},
	{
		id: 'area',
		name: '넓이',
		units: [
			u('cm2', '제곱센티미터', 'cm²', 0.0001),
			u('m2', '제곱미터', 'm²', 1),
			u('km2', '제곱킬로미터', 'km²', 1_000_000),
			u('ha', '헥타르', 'ha', 10_000),
			u('ac', '에이커', 'ac', 4046.8564224),
			u('ft2', '제곱피트', 'ft²', 0.09290304),
			u('pyeong', '평', '평', 400 / 121)
		]
	},
	{
		id: 'weight',
		name: '무게',
		units: [
			u('mg', '밀리그램', 'mg', 0.001),
			u('g', '그램', 'g', 1),
			u('kg', '킬로그램', 'kg', 1000),
			u('t', '톤', 't', 1_000_000),
			u('oz', '온스', 'oz', 28.349523125),
			u('lb', '파운드', 'lb', 453.59237),
			u('don', '돈', '돈', 3.75),
			u('geun', '근', '근', 600)
		]
	},
	{
		id: 'volume',
		name: '부피',
		units: [
			u('ml', '밀리리터', 'mL', 0.001),
			u('l', '리터', 'L', 1),
			u('m3', '세제곱미터', 'm³', 1000),
			u('cup', '컵(미국)', 'cup', 0.2365882365),
			u('gal', '갤런(미국)', 'gal', 3.785411784),
			u('floz', '액량온스(미국)', 'fl oz', 0.0295735295625),
			u('doe', '되', '되', 1.8039)
		]
	},
	{
		id: 'temperature',
		name: '온도',
		units: [
			{ id: 'c', name: '섭씨', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
			{
				id: 'f',
				name: '화씨',
				symbol: '°F',
				toBase: (v) => ((v - 32) * 5) / 9,
				fromBase: (v) => (v * 9) / 5 + 32
			},
			{
				id: 'k',
				name: '켈빈',
				symbol: 'K',
				toBase: (v) => v - 273.15,
				fromBase: (v) => v + 273.15
			}
		]
	},
	{
		id: 'speed',
		name: '속도',
		units: [
			u('mps', '미터/초', 'm/s', 1),
			u('kph', '킬로미터/시', 'km/h', 1000 / 3600),
			u('mph', '마일/시', 'mph', 1609.344 / 3600),
			u('kn', '노트', 'kn', 1852 / 3600)
		]
	},
	{
		id: 'data',
		name: '데이터',
		units: [
			u('bit', '비트', 'bit', 1 / 8),
			u('B', '바이트', 'B', 1),
			u('KB', '킬로바이트', 'KB', 1024),
			u('MB', '메가바이트', 'MB', 1024 ** 2),
			u('GB', '기가바이트', 'GB', 1024 ** 3),
			u('TB', '테라바이트', 'TB', 1024 ** 4)
		]
	},
	{
		id: 'time',
		name: '시간',
		units: [
			u('ms', '밀리초', 'ms', 0.001),
			u('s', '초', '초', 1),
			u('min', '분', '분', 60),
			u('h', '시간', '시간', 3600),
			u('d', '일', '일', 86_400),
			u('wk', '주', '주', 604_800),
			u('yr', '년(365일)', '년', 31_536_000)
		]
	}
];

export function convert(value: number, from: Unit, to: Unit): number {
	const base = from.toBase ? from.toBase(value) : value * (from.factor ?? 1);
	return to.fromBase ? to.fromBase(base) : base / (to.factor ?? 1);
}

/** Readable number for any magnitude: up to 10 significant digits, exponent when extreme. */
export function formatValue(n: number): string {
	if (n === 0) return '0';
	const abs = Math.abs(n);
	const text =
		abs >= 1e15 || abs < 1e-6
			? n.toExponential(6).replace(/\.?0+e/, 'e')
			: Number(n.toPrecision(10)).toLocaleString('en-US', { maximumFractionDigits: 10 });
	return text.replace(/^-/, '−');
}
