/**
 * Expression model for the basic calculator.
 * Expressions use display glyphs: + − × ÷ % ( ) and digits/decimal point.
 */

export type Key =
	| '0'
	| '1'
	| '2'
	| '3'
	| '4'
	| '5'
	| '6'
	| '7'
	| '8'
	| '9'
	| '.'
	| '+'
	| '−'
	| '×'
	| '÷'
	| '%'
	| '()'
	| 'AC'
	| 'del';

export type CalcState = { expr: string; done: boolean };

const MAX_LENGTH = 40;
const OPS = '+−×÷';
const isOp = (c: string) => c !== '' && OPS.includes(c);

/** Evaluates an expression. Throws on malformed input or non-finite results. */
export function evaluate(expr: string): number {
	const s = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
	let i = 0;

	const factor = (): number => {
		if (s[i] === '-') {
			i++;
			return -factor();
		}
		let v: number;
		if (s[i] === '(') {
			i++;
			v = sum();
			if (s[i] === ')') i++;
		} else {
			const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
			if (!m) throw new Error('Malformed expression');
			i += m[0].length;
			v = parseFloat(m[0]);
		}
		while (s[i] === '%') {
			i++;
			v = v / 100;
		}
		return v;
	};

	const term = (): number => {
		let v = factor();
		while (s[i] === '*' || s[i] === '/') {
			const op = s[i++];
			const r = factor();
			v = op === '*' ? v * r : v / r;
		}
		return v;
	};

	const sum = (): number => {
		let v = term();
		while (s[i] === '+' || s[i] === '-') {
			const op = s[i++];
			const r = term();
			v = op === '+' ? v + r : v - r;
		}
		return v;
	};

	const v = sum();
	if (i !== s.length || !Number.isFinite(v)) throw new Error('Malformed expression');
	// Trim binary floating-point noise such as 0.1 + 0.2 = 0.30000000000000004.
	return Number(v.toPrecision(12));
}

/** Formats a number with thousands separators and a typographic minus. */
export function formatNumber(v: number): string {
	return v.toLocaleString('en-US', { maximumFractionDigits: 10 }).replace('-', '−');
}

/** Converts a result into an expression that can be edited further. */
export function toExpr(v: number): string {
	return String(v).replace('-', '−');
}

/** Adds thousands separators to every number in an expression. */
export function prettyExpr(expr: string): string {
	return expr.replace(/\d+(\.\d*)?/g, (m) => {
		const [a, b] = m.split('.');
		return Number(a).toLocaleString('en-US') + (b !== undefined ? '.' + b : '');
	});
}

/** Live result shown under the expression while typing, or '' when not useful. */
export function preview(state: CalcState): string {
	const { expr, done } = state;
	if (done || !/[+−×÷%(]/.test(expr.replace(/^−/, ''))) return '';
	try {
		return '= ' + formatNumber(evaluate(expr.replace(/[+−×÷(]+$/, '')));
	} catch {
		return '';
	}
}

/** Applies one key press (everything except '='). */
export function press(state: CalcState, key: Key): CalcState {
	let { expr } = state;
	const { done } = state;
	const last = expr.slice(-1);

	if (/^[0-9]$/.test(key)) {
		expr = done ? key : expr + key;
	} else if (key === '.') {
		if (done) expr = '';
		const seg = /[\d.]*$/.exec(expr)?.[0] ?? '';
		if (!seg.includes('.')) expr += seg === '' ? '0.' : '.';
	} else if (isOp(key)) {
		if (expr === '') {
			if (key === '−') expr = '−';
		} else if (isOp(last)) {
			// Allow a negative operand after × or ÷; otherwise replace the operator.
			expr = key === '−' && (last === '×' || last === '÷') ? expr + key : expr.slice(0, -1) + key;
		} else if (last !== '(') {
			expr += key;
		}
	} else if (key === '%') {
		if (/[\d)]/.test(last)) expr += '%';
	} else if (key === '()') {
		const open = (expr.match(/\(/g) ?? []).length - (expr.match(/\)/g) ?? []).length;
		if (expr === '' || isOp(last) || last === '(') expr += '(';
		else if (open > 0) expr += ')';
		else expr += '×(';
	} else if (key === 'AC') {
		expr = '';
	} else if (key === 'del') {
		expr = done ? '' : expr.slice(0, -1);
	}

	return { expr: expr.slice(0, MAX_LENGTH), done: false };
}

const KEYBOARD: Record<string, Key | '='> = {
	'.': '.',
	',': '.',
	'+': '+',
	'-': '−',
	'*': '×',
	x: '×',
	X: '×',
	'/': '÷',
	'%': '%',
	'(': '()',
	')': '()',
	Enter: '=',
	'=': '=',
	Backspace: 'del',
	Delete: 'AC',
	Escape: 'AC'
};

/** Maps a KeyboardEvent.key to a keypad key, or null when the key is not used. */
export function keyFromKeyboard(key: string): Key | '=' | null {
	if (/^[0-9]$/.test(key)) return key as Key;
	return KEYBOARD[key] ?? null;
}
