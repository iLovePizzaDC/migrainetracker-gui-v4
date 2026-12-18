import type { NewMedicineStock } from '@/shared/api/medicine-stock.api';

export type { NewMedicineStock };

export type MedicineStock = NewMedicineStock & {
	id: string;
	name: string;
	abbreviation: string;
};
