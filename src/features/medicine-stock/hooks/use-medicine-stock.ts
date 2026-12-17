import { MedicineStockContext } from '@/features/medicine-stock/context/medicine-stock-context';
import { useContext } from 'react';

export const useMedicineStock = () => {
	const context = useContext(MedicineStockContext);
	if (!context) throw new Error('useMedicineStock must be used within a MedicineStockProvider');
	return context;
};
