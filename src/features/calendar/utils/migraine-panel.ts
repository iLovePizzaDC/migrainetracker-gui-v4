import type { Entry } from '@/features/calendar/types/calendar';
import { DEFAULT_DURATION, DEFAULT_MIDAS } from '@/features/calendar/constants/calendar';
import { INTENSITY_TYPES, SYMPTOM_TYPES } from '@/shared/constants/event/event-details';

export function getInitialFormState(prefilled?: Entry | null): Entry {
	if (prefilled) {
		return {
			durations: Array.isArray(prefilled.durations)
				? prefilled.durations.map((duration) => ({ ...duration }))
				: [{ ...DEFAULT_DURATION }],
			intensity: prefilled.intensity ?? INTENSITY_TYPES.MEDIUM,
			symptoms: Array.isArray(prefilled.symptoms) ? [...prefilled.symptoms] : [],
			medicines: Array.isArray(prefilled.medicines)
				? prefilled.medicines.map((medicine) => ({
						...medicine,
						medicine: { ...medicine.medicine },
					}))
				: [],
			midas: { ...DEFAULT_MIDAS, ...prefilled.midas },
		};
	}

	return {
		durations: [{ ...DEFAULT_DURATION }],
		intensity: INTENSITY_TYPES.MEDIUM,
		symptoms: [SYMPTOM_TYPES.NOISE, SYMPTOM_TYPES.LIGHT],
		medicines: [],
		midas: { ...DEFAULT_MIDAS },
	};
}
