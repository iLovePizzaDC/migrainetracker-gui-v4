import { api } from '@/shared/api/api';
import type { Medicine, NewMedicine } from '@/shared/types/medicine';

export const fetchUserMedicinesGet = async (): Promise<Medicine[]> => {
	const response = await api.get('UserMedicine');
	return response.data;
};

export const fetchUserMedicinesPost = async (medicine: NewMedicine): Promise<Medicine> => {
	const response = await api.post('UserMedicine', null, {
		params: {
			name: medicine.name,
			abbreviation: medicine.abbreviation,
			type: medicine.type,
		},
	});
	return response.data;
};

export const fetchUserMedicinesDelete = async (
	name: string,
	abbreviation: string,
): Promise<Medicine[]> => {
	const response = await api.delete('UserMedicine', {
		params: { name, abbreviation },
	});
	return response.data;
};
