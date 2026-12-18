import { describe, expect, it } from 'vitest';
import { formatTakenMedicines } from '@/shared/utils/event-parser';

const makeMedicine = (abbreviation: string, taken: number, effectiveness: number) => ({
	medicine: { abbreviation, label: abbreviation.toUpperCase() },
	taken,
	effectiveness,
});

describe('formatTakenMedicines', () => {
	it('keeps the effectiveness count instead of collapsing it to yes or no', () => {
		expect(formatTakenMedicines([makeMedicine('st', 2, 1), makeMedicine('suma', 1, 0)])).toEqual({
			medicine: { st: 2, suma: 1 },
			effectiveness: { st: 1, suma: 0 },
		});
	});

	it('keeps a medicine ineffective when no dose worked', () => {
		expect(formatTakenMedicines([makeMedicine('ibu', 3, 0)])).toEqual({
			medicine: { ibu: 3 },
			effectiveness: { ibu: 0 },
		});
	});

	it('returns empty maps when nothing was taken', () => {
		expect(formatTakenMedicines([])).toEqual({ medicine: {}, effectiveness: {} });
		expect(formatTakenMedicines([makeMedicine('ibu', 0, 1)])).toEqual({
			medicine: {},
			effectiveness: {},
		});
	});

	it('sums effectiveness counts for the same medicine', () => {
		expect(formatTakenMedicines([makeMedicine('ibu', 1, 0), makeMedicine('ibu', 1, 1)])).toEqual({
			medicine: { ibu: 2 },
			effectiveness: { ibu: 1 },
		});
	});

	it('does not let effectiveness exceed the doses taken', () => {
		expect(formatTakenMedicines([makeMedicine('ibu', 2, 5)])).toEqual({
			medicine: { ibu: 2 },
			effectiveness: { ibu: 2 },
		});
	});
});
