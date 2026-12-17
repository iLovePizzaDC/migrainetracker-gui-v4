import type { AppendMedicine } from '@/shared/types/calendar';
import type { EffectivenessType } from '@/shared/constants/event/event-details';

export type TakenMedicines = {
	medicine: Record<string, number>;
	effectiveness: Record<string, EffectivenessType>;
};

export const formatTakenMedicines = (medicines: AppendMedicine[]): TakenMedicines => {
	const medicine: Record<string, number> = {};
	const effectiveness: Record<string, EffectivenessType> = {};

	for (const item of medicines) {
		const abbreviation = item.medicine.abbreviation.trim();
		if (!abbreviation || item.taken <= 0) continue;

		medicine[abbreviation] = (medicine[abbreviation] ?? 0) + item.taken;
		if (item.effectiveness > 0) effectiveness[abbreviation] = 'yes';
		else if (!effectiveness[abbreviation]) effectiveness[abbreviation] = 'no';
	}

	return { medicine, effectiveness };
};
