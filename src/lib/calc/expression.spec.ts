import { describe, expect, it } from 'vitest';
import {
	evaluate,
	formatNumber,
	keyFromKeyboard,
	preview,
	prettyExpr,
	press,
	type Key
} from './expression';

const type = (keys: Key[]) => keys.reduce((s, k) => press(s, k), { expr: '', done: false });

describe('evaluate', () => {
	it('respects operator precedence', () => {
		expect(evaluate('2+3×4')).toBe(14);
		expect(evaluate('(2+3)×4')).toBe(20);
		expect(evaluate('10−4÷2')).toBe(8);
	});

	it('handles negatives, decimals and percent', () => {
		expect(evaluate('−3×−2')).toBe(6);
		expect(evaluate('0.1+0.2')).toBe(0.3);
		expect(evaluate('200×15%')).toBe(30);
	});

	it('tolerates a missing closing parenthesis', () => {
		expect(evaluate('2×(3+4')).toBe(14);
	});

	it('throws on malformed or non-finite input', () => {
		expect(() => evaluate('')).toThrow();
		expect(() => evaluate('2+')).toThrow();
		expect(() => evaluate('1÷0')).toThrow();
	});
});

describe('press', () => {
	it('replaces a trailing operator', () => {
		expect(type(['5', '+', '×']).expr).toBe('5×');
	});

	it('allows a negative operand after × and ÷', () => {
		expect(type(['5', '×', '−', '2']).expr).toBe('5×−2');
	});

	it('allows one decimal point per number', () => {
		expect(type(['.', '5', '.', '+', '.']).expr).toBe('0.5+0.');
	});

	it('opens and closes parentheses smartly', () => {
		expect(type(['()', '2', '+', '3', '()']).expr).toBe('(2+3)');
		expect(type(['4', '()']).expr).toBe('4×(');
	});

	it('starts a new number after a finished result', () => {
		expect(press({ expr: '42', done: true }, '7').expr).toBe('7');
		expect(press({ expr: '42', done: true }, '+').expr).toBe('42+');
	});
});

describe('formatting', () => {
	it('adds thousands separators', () => {
		expect(formatNumber(-1234567.5)).toBe('−1,234,567.5');
		expect(prettyExpr('1280×12.50')).toBe('1,280×12.50');
	});

	it('previews only while an operation is pending', () => {
		expect(preview({ expr: '1280×12', done: false })).toBe('= 15,360');
		expect(preview({ expr: '1280', done: false })).toBe('');
		expect(preview({ expr: '2+', done: false })).toBe('= 2');
	});
});

describe('keyboard', () => {
	it('maps PC keys to keypad keys', () => {
		expect(keyFromKeyboard('7')).toBe('7');
		expect(keyFromKeyboard('-')).toBe('−');
		expect(keyFromKeyboard('*')).toBe('×');
		expect(keyFromKeyboard('/')).toBe('÷');
		expect(keyFromKeyboard('(')).toBe('()');
		expect(keyFromKeyboard('Enter')).toBe('=');
		expect(keyFromKeyboard('Backspace')).toBe('del');
		expect(keyFromKeyboard('Escape')).toBe('AC');
	});

	it('ignores unrelated keys', () => {
		expect(keyFromKeyboard('a')).toBeNull();
		expect(keyFromKeyboard('Tab')).toBeNull();
		expect(keyFromKeyboard('F5')).toBeNull();
	});
});
