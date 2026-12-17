import type { MedicineStock } from '@/features/medicine-stock/types/stock';
import {
	changeStockQuantity,
	formatStockQuantity,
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

describe('changeStockQuantity', () => {
	it('changes only the matching item and never goes below zero', () => {
		const items = [item(1), { ...item(4), id: 'stock-2' }];

		expect(changeStockQuantity(items, 'stock-1', -1)[0].quantity).toBe(0);
		expect(changeStockQuantity(items, 'stock-1', -5)[0].quantity).toBe(0);
		expect(changeStockQuantity(items, 'stock-2', 1)[1].quantity).toBe(5);
		expect(changeStockQuantity(items, 'stock-2', 1)[0].quantity).toBe(1);
	});
});
