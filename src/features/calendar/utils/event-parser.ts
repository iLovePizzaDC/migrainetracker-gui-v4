import type { Entry, StoredEntry } from '@/features/calendar/types/calendar';
import type {
	MigraineDescription,
	MigraineEvent,
	ProphylaxisDescription,
} from '@/features/calendar/types/event';
import type { RawEventResponse } from '@/shared/api/types/event';
import { parseDecimalToTime } from '@/shared/utils/date';

const EMPTY_MIDAS: MigraineDescription['midas'] = {
	workMissed: false,
	workImpaired: false,
	choresMissed: false,
	choresImpaired: false,
	socialMissed: false,
};

const toFiniteNumber = (value: unknown): number | null => {
	if (typeof value === 'number' && Number.isFinite(value)) return value;
	if (typeof value === 'string' && value.trim() !== '') {
		const parsed = Number(value);
		if (Number.isFinite(parsed)) return parsed;
	}
	return null;
};

const normalizeDurationRange = (value: unknown): { start: number; end: number } | null => {
	if (!value || typeof value !== 'object') return null;
	const range = value as Record<string, unknown>;
	const start = toFiniteNumber(range.start);
	const end = toFiniteNumber(range.end);
	if (start === null || end === null) return null;
	return { start, end };
};

const normalizeMigraineDescription = (raw: unknown): MigraineDescription | null => {
	if (!raw || typeof raw !== 'object') return null;

	const description = raw as Record<string, unknown>;
	if (!Array.isArray(description.duration)) return null;

	const duration = description.duration.map(normalizeDurationRange);
	if (duration.some((range) => range === null)) return null;

	const symptoms = Array.isArray(description.symptoms)
		? (description.symptoms as MigraineDescription['symptoms'])
		: [];

	const midas =
		description.midas && typeof description.midas === 'object'
			? ({
					...EMPTY_MIDAS,
					...(description.midas as MigraineDescription['midas']),
				} as MigraineDescription['midas'])
			: EMPTY_MIDAS;

	const medicine = normalizeMedicineCounts(description.medicine);

	return {
		duration: duration as { start: number; end: number }[],
		intensity: description.intensity as MigraineDescription['intensity'],
		symptoms,
		medicine,
		effectiveness: normalizeEffectivenessCounts(description.effectiveness, medicine),
		midas,
	};
};

export const parseMigraineEventDescription = (
	event: RawEventResponse,
): MigraineDescription | null => {
	try {
		return normalizeMigraineDescription(event.description);
	} catch {
		return null;
	}
};

export const parseProphylaxisEventDescription = (
	event: RawEventResponse,
): ProphylaxisDescription | null => {
	const description = event.description;
	if (!description || typeof description !== 'object' || !('medication' in description))
		return null;
	if (typeof description.medication !== 'string' || typeof description.dose !== 'string')
		return null;
	return { medication: description.medication, dose: description.dose };
};

const normalizeMedicineCounts = (value: unknown): Record<string, number> => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

	const medicine: Record<string, number> = {};
	for (const [abbreviation, amount] of Object.entries(value)) {
		const key = abbreviation.trim();
		const count = toFiniteNumber(amount);
		if (!key || count === null || count <= 0) continue;
		medicine[key] = count;
	}
	return medicine;
};

const takenFor = (medicine: Record<string, number>, abbreviation: string) => {
	const direct = medicine[abbreviation];
	if (direct) return direct;

	const key = Object.keys(medicine).find(
		(name) => name.toLowerCase() === abbreviation.toLowerCase(),
	);
	return key ? medicine[key] : 0;
};

const clampCount = (count: number, taken: number) =>
	Math.max(0, Math.min(Math.trunc(count), taken));

const normalizeEffectivenessCounts = (
	value: unknown,
	medicine: Record<string, number>,
): Record<string, number> => {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return {};

	const effectiveness: Record<string, number> = {};
	for (const [abbreviation, effect] of Object.entries(value)) {
		const key = abbreviation.trim();
		const count = typeof effect === 'number' && Number.isFinite(effect) ? effect : null;
		if (!key || count === null) continue;
		const taken = takenFor(medicine, key);
		effectiveness[key] = taken > 0 ? clampCount(count, taken) : Math.max(0, Math.trunc(count));
	}
	return effectiveness;
};

const effectFor = (effectiveness: Record<string, number>, abbreviation: string) => {
	if (Object.prototype.hasOwnProperty.call(effectiveness, abbreviation)) {
		return effectiveness[abbreviation];
	}

	const key = Object.keys(effectiveness).find(
		(name) => name.toLowerCase() === abbreviation.toLowerCase(),
	);
	return key ? effectiveness[key] : undefined;
};

export const parseMedicineData = (
	medicine: Record<string, number>,
	effectiveness: Record<string, number>,
) =>
	Object.entries(medicine).map(([abbreviation, taken]) => ({
		medicine: { abbreviation, label: abbreviation.toUpperCase() },
		taken,
		effectiveness: clampCount(effectFor(effectiveness, abbreviation) ?? 0, taken),
	}));

export const createEntry = (event: MigraineEvent): Entry => ({
	durations: event.description.duration.map(({ start, end }, index: number) => ({
		id: index,
		startTime: parseDecimalToTime(start),
		endTime: parseDecimalToTime(end),
	})),
	intensity: event.description.intensity,
	symptoms: event.description.symptoms,
	medicines: parseMedicineData(event.description.medicine, event.description.effectiveness),
	midas: event.description.midas || {
		workMissed: false,
		workImpaired: false,
		choresMissed: false,
		choresImpaired: false,
		socialMissed: false,
	},
});

export const enrichMedicineLabels = (
	medicines: Entry['medicines'],
	userMedicineOptions: { value: string; label: string }[],
): Entry['medicines'] => {
	return medicines.map((med) => {
		const { abbreviation, label } = med.medicine;

		if (abbreviation.toLowerCase() !== label.toLowerCase()) return med;

		const match = userMedicineOptions.find(
			(option) => option.value.toLowerCase() === abbreviation.toLowerCase(),
		);

		return match ? { ...med, medicine: { abbreviation, label: match.label } } : med;
	});
};

export const isSavedEntryRaw = (obj: unknown): obj is StoredEntry => {
	if (!obj || typeof obj !== 'object') return false;

	const record = obj as Record<string, unknown>;
	if (typeof record.date !== 'string') return false;
	if (!Array.isArray(record.durations)) return false;

	return true;
};
