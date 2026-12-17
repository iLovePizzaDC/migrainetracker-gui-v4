import type { MedicineType } from '@/shared/constants/user/medicine';

export type Medicine = {
	id: string;
	name: string;
	abbreviation: string;
	type: MedicineType;
};

export type NewMedicine = Omit<Medicine, 'id'>;
