import type { MedicineStock } from '@/features/medicine-stock/types/stock';

export type StockLevel = 'out' | 'low' | 'ok';

export function stockLevel(item: MedicineStock): StockLevel {
	if (item.quantity <= 0) return 'out';
	if (item.quantity <= item.lowStockAt) return 'low';
	return 'ok';
}

export function formatStockQuantity(quantity: number): string {
	return quantity === 1 ? '1 dose' : `${quantity} doses`;
}

export function changeStockQuantity<T extends { id: string; quantity: number }>(
	items: T[],
	id: string,
	delta: number,
): T[] {
	return items.map((item) =>
		item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item,
	);
}
