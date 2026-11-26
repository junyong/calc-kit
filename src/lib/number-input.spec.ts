import { describe, expect, it } from 'vitest';
import { caretAfter, display, sanitize, stepRaw } from './number-input';

describe('sanitize', () => {
	it('keeps digits only for integer fields', () => {
		expect(sanitize('1,234원', 0, 13)).toBe('1234');
		expect(sanitize('1.5', 0, 13)).toBe('15');
	});

	it('keeps one decimal point and limits decimals', () => {
		expect(sanitize('4.5.6', 2, 3)).toBe('4.56');
		expect(sanitize('3.', 2, 3)).toBe('3.');
		expect(sanitize('.5', 2, 3)).toBe('0.5');
	});

	it('keeps a leading minus only when negatives are allowed', () => {
		expect(sanitize('-40', 0, 3)).toBe('40');
		expect(sanitize('−40.5', 1, 3, true)).toBe('-40.5');
		expect(sanitize('4-0', 0, 3, true)).toBe('40');
		expect(sanitize('-', 0, 3, true)).toBe('-');
	});

	it('strips leading zeros and limits integer digits', () => {
		expect(sanitize('007', 0, 13)).toBe('7');
		expect(sanitize('0', 0, 13)).toBe('0');
		expect(sanitize('12345', 0, 3)).toBe('123');
	});
});

describe('display and caret', () => {
	it('groups the integer part only', () => {
		expect(display('1234567.125')).toBe('1,234,567.125');
		expect(display('')).toBe('');
		expect(display('-1234')).toBe('-1,234');
	});

	it('keeps the caret after the same digit', () => {
		// Typing "9" after "12" in "12,345" gives "129,345"; the caret stays after the 9.
		expect(caretAfter('129,345', '129')).toBe(3);
		// Deleting the "3" in "1,234" gives "124"; the caret stays after "12".
		expect(caretAfter('124', '1,2')).toBe(2);
		expect(caretAfter('100', '')).toBe(0);
	});
});

describe('stepRaw', () => {
	it('steps, rounds and clamps', () => {
		expect(stepRaw('4.5', 0.1, 0, 99.9, 2)).toBe('4.6');
		expect(stepRaw('0.05', -0.1, 0, 99.9, 2)).toBe('0');
		expect(stepRaw('', 1, 1, 99, 0)).toBe('1');
		expect(stepRaw('99', 1, 1, 99, 0)).toBe('99');
	});
});
