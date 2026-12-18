import type { MedicineStock, NewMedicineStock } from '@/features/medicine-stock/types/stock';
import { createContext } from 'react';

interface IMedicineStockContext {
	items: MedicineStock[];
	isLoading: boolean;
	changeQuantity: (id: string, delta: number) => void;
	addItem: (draft: NewMedicineStock) => Promise<void>;
	removeItem: (id: string) => Promise<void>;
	reloadStock: () => Promise<void>;
}

export const MedicineStockContext = createContext<IMedicineStockContext | null>(null);
