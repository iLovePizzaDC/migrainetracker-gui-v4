import { api } from '@/shared/api/api';

export type MedicineStockResponse = {
	id: string;
	medicineId: string;
	quantity: number;
	lowStockAt: number;
};

export type NewMedicineStock = Omit<MedicineStockResponse, 'id'>;

export const fetchMedicineStock = async (): Promise<MedicineStockResponse[]> => {
	const response = await api.get('MedicineStock');
	return response.data;
};

export const fetchMedicineStockPost = async (
	stock: NewMedicineStock,
): Promise<MedicineStockResponse> => {
	const response = await api.post('MedicineStock', stock);
	return response.data;
};

export const fetchMedicineStockPatch = async (
	id: string,
	quantity: number,
): Promise<MedicineStockResponse> => {
	const response = await api.patch(`MedicineStock/${id}`, { quantity });
	return response.data;
};

export const fetchMedicineStockDelete = async (id: string): Promise<void> => {
	await api.delete(`MedicineStock/${id}`);
};
