import type { MedicineType } from '@/shared/constants/user/medicine';

export type Medicine = {
	medicineId: number;
	name: string;
	abbreviation: string;
	type: MedicineType;
};
