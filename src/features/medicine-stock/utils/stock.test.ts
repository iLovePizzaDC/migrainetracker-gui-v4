import type { MedicineStock } from '@/features/medicine-stock/types/stock';
import {
	changeStockQuantity,
	formatStockQuantity,
	parseDoseCount,
	stockForListedMedicines,
	stockLevel,
} from '@/features/medicine-stock/utils/stock';
import { describe, expect, it } from 'vitest';

const item = (quantity: number, lowStockAt = 5): MedicineStock => ({
	id: 'stock-1',
	medicineId: 'med-1',
	name: 'Ibuprofen',
	abbreviation: 'ibu',
	quantity,
	lowStockAt,
});

describe('stockLevel', () => {
	it('marks an empty stock as out', () => {
		expect(stockLevel(item(0))).toBe('out');
	});

	it('marks a stock at the threshold as low', () => {
		expect(stockLevel(item(5, 5))).toBe('low');
	});

	it('marks a stock above the threshold as ok', () => {
		expect(stockLevel(item(6, 5))).toBe('ok');
	});
});

describe('formatStockQuantity', () => {
	it('labels the count as doses', () => {
		expect(formatStockQuantity(1)).toBe('1 dose');
		expect(formatStockQuantity(18)).toBe('18 doses');
	});
});

describe('parseDoseCount', () => {
	it('keeps a whole number of doses', () => {
		expect(parseDoseCount('0')).toBe(0);
		expect(parseDoseCount('12')).toBe(12);
		expect(parseDoseCount(' 3 ')).toBe(3);
	});

	it('rejects an empty or partial amount', () => {
		expect(parseDoseCount('')).toBeNull();
		expect(parseDoseCount('1.5')).toBeNull();
		expect(parseDoseCount('-1')).toBeNull();
	});
});

describe('stockForListedMedicines', () => {
	it('drops stock whose medicine left the list', () => {
		const items = [item(18), { ...item(3), id: 'stock-2', medicineId: 'med-2' }];

		expect(stockForListedMedicines(items, [{ id: 'med-2' }])).toEqual([items[1]]);
	});

	it('keeps every row while the medicine list is missing', () => {
		const items = [item(18)];

		expect(stockForListedMedicines(items, null)).toEqual(items);
		expect(stockForListedMedicines(items, [])).toEqual(items);
	});
});

describe('changeStockQuantity', () => {
	it('changes only the matching item and never goes below zero', () => {
		const items = [item(1), { ...item(4), id: 'stock-2' }];

		expect(changeStockQuantity(items, 'stock-1', -1)[0].quantity).toBe(0);
		expect(changeStockQuantity(items, 'stock-1', -5)[0].quantity).toBe(0);
		expect(changeStockQuantity(items, 'stock-2', 1)[1].quantity).toBe(5);
		expect(changeStockQuantity(items, 'stock-2', 1)[0].quantity).toBe(1);
	});
});
