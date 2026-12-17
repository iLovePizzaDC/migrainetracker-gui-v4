export type MedicineStock = {
	id: string;
	medicineId: string;
	name: string;
	abbreviation: string;
	quantity: number;
	lowStockAt: number;
};

export type NewMedicineStock = {
	medicineId: string;
	quantity: number;
	lowStockAt: number;
};
