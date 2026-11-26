import { describe, expect, it } from 'vitest';
import { categories, convert, formatValue } from './units';

const unit = (category: string, id: string) => {
	const found = categories.find((c) => c.id === category)?.units.find((x) => x.id === id);
	if (!found) throw new Error(`unknown unit ${category}/${id}`);
	return found;
};

describe('convert', () => {
	it('converts linear units', () => {
		expect(convert(1, unit('length', 'in'), unit('length', 'cm'))).toBeCloseTo(2.54);
		expect(convert(1, unit('weight', 'geun'), unit('weight', 'g'))).toBe(600);
		expect(convert(1, unit('data', 'GB'), unit('data', 'MB'))).toBe(1024);
	});

	it('converts Korean area units', () => {
		expect(convert(1, unit('area', 'pyeong'), unit('area', 'm2'))).toBeCloseTo(3.305785, 6);
		expect(convert(84, unit('area', 'm2'), unit('area', 'pyeong'))).toBeCloseTo(25.41, 2);
	});

	it('converts temperatures', () => {
		expect(convert(100, unit('temperature', 'c'), unit('temperature', 'f'))).toBeCloseTo(212);
		expect(convert(32, unit('temperature', 'f'), unit('temperature', 'k'))).toBeCloseTo(273.15);
	});

	it('has unique unit ids per category', () => {
		for (const c of categories) {
			expect(new Set(c.units.map((x) => x.id)).size).toBe(c.units.length);
		}
	});
});

describe('formatValue', () => {
	it('trims floating noise and groups digits', () => {
		expect(formatValue(2.5400000000000005)).toBe('2.54');
		expect(formatValue(1234567.891)).toBe('1,234,567.891');
		expect(formatValue(-40)).toBe('−40');
	});

	it('switches to exponent form for extreme values', () => {
		expect(formatValue(1e-9)).toBe('1e-9');
		expect(formatValue(1.5e20)).toBe('1.5e+20');
	});
});
