import type { AppendMedicine } from '@/shared/types/calendar';

export type TakenMedicines = {
	medicine: Record<string, number>;
	effectiveness: Record<string, number>;
};

const clampCount = (count: number, taken: number) =>
	Math.max(0, Math.min(Math.trunc(count), taken));

export const formatTakenMedicines = (medicines: AppendMedicine[]): TakenMedicines => {
	const medicine: Record<string, number> = {};
	const effectiveness: Record<string, number> = {};

	for (const item of medicines) {
		const abbreviation = item.medicine.abbreviation.trim();
		const taken = Math.trunc(item.taken);
		if (!abbreviation || taken <= 0) continue;

		medicine[abbreviation] = (medicine[abbreviation] ?? 0) + taken;
		effectiveness[abbreviation] =
			(effectiveness[abbreviation] ?? 0) + clampCount(item.effectiveness, taken);
	}

	for (const [abbreviation, taken] of Object.entries(medicine)) {
		effectiveness[abbreviation] = clampCount(effectiveness[abbreviation] ?? 0, taken);
	}

	return { medicine, effectiveness };
};
