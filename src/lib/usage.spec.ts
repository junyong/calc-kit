import { describe, expect, it } from 'vitest';
import { pickFrequent } from './usage';

const items = ['calc', 'loan', 'unit', 'vat'].map((slug) => ({ slug }));
const [calc, loan] = items;
const slugs = (list: { slug: string }[]) => list.map((t) => t.slug);

describe('pickFrequent', () => {
	it('shows the defaults before anything is used', () => {
		expect(slugs(pickFrequent(items, {}, [calc, loan], 2))).toEqual(['calc', 'loan']);
	});

	it('ranks by use count and keeps list order on ties', () => {
		expect(slugs(pickFrequent(items, { vat: 5, unit: 2, loan: 2 }, [calc, loan], 2))).toEqual([
			'vat',
			'loan'
		]);
	});

	it('fills remaining slots with defaults without duplicates', () => {
		expect(slugs(pickFrequent(items, { loan: 1 }, [calc, loan], 2))).toEqual(['loan', 'calc']);
		expect(slugs(pickFrequent(items, { unit: 3 }, [calc, loan], 2))).toEqual(['unit', 'calc']);
	});
});
