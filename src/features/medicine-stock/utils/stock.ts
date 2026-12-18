import type { MedicineStock } from '@/features/medicine-stock/types/stock';

export type StockLevel = 'out' | 'low' | 'ok';

export function stockLevel(item: MedicineStock): StockLevel {
	if (item.quantity <= 0) return 'out';
	if (item.quantity <= item.lowStockAt) return 'low';
	return 'ok';
}

export function doseWord(quantity: number): 'dose' | 'doses' {
	return quantity === 1 ? 'dose' : 'doses';
}

export function formatStockQuantity(quantity: number): string {
	return `${quantity} ${doseWord(quantity)}`;
}

export function parseDoseCount(value: string): number | null {
	if (!/^\d+$/.test(value.trim())) return null;
	return Number(value);
}

export function stockForListedMedicines<T extends { medicineId: string }>(
	items: T[],
	medicines: { id: string }[] | null,
): T[] {
	if (medicines === null || medicines.length === 0) return items;

	const medicineIds = new Set(medicines.map((medicine) => medicine.id));
	return items.filter((item) => medicineIds.has(item.medicineId));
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
