import { describe, expect, it } from 'vitest';
import { formatTakenMedicines } from '@/shared/utils/event-parser';

const makeMedicine = (abbreviation: string, taken: number, effectiveness: number) => ({
	medicine: { abbreviation, label: abbreviation.toUpperCase() },
	taken,
	effectiveness,
});

describe('formatTakenMedicines', () => {
	it('counts repeated doses and marks the medicine effective when any dose worked', () => {
		expect(formatTakenMedicines([makeMedicine('st', 2, 1), makeMedicine('suma', 1, 0)])).toEqual({
			medicine: { st: 2, suma: 1 },
			effectiveness: { st: 'yes', suma: 'no' },
		});
	});

	it('marks a medicine ineffective when no dose worked', () => {
		expect(formatTakenMedicines([makeMedicine('ibu', 3, 0)])).toEqual({
			medicine: { ibu: 3 },
			effectiveness: { ibu: 'no' },
		});
	});

	it('returns empty maps when nothing was taken', () => {
		expect(formatTakenMedicines([])).toEqual({ medicine: {}, effectiveness: {} });
		expect(formatTakenMedicines([makeMedicine('ibu', 0, 1)])).toEqual({
			medicine: {},
			effectiveness: {},
		});
	});

	it('keeps yes when another row of the same medicine did not work', () => {
		expect(
			formatTakenMedicines([makeMedicine('ibu', 1, 0), makeMedicine('ibu', 1, 1)]),
		).toEqual({
			medicine: { ibu: 2 },
			effectiveness: { ibu: 'yes' },
		});
	});
});
