import {
	groupAreaPoints,
	scaleAreaThreshold,
} from '@/features/chart-cards/utils/group-area-points';
import { TIME_FRAME_UNITS } from '@/shared/constants/chart-cards/cards';
import type { ChartData } from '@/shared/types/chart';
import { describe, expect, it } from 'vitest';

const series = (length: number, value = 1): ChartData =>
	Array.from({ length }, (_, index) => ({ name: `p${index}`, value }));

describe('groupAreaPoints', () => {
	it('leaves a short series unchanged', () => {
		const data = [
			{ name: '09/25', value: 4 },
			{ name: '10/25', value: 6 },
		];

		expect(groupAreaPoints(data, TIME_FRAME_UNITS.MONTHS)).toEqual({
			bucketSize: 1,
			points: [
				{ name: '09/25', value: 4, rangeLabel: '09/25' },
				{ name: '10/25', value: 6, rangeLabel: '10/25' },
			],
		});
	});

	it('keeps up to 24 daily points as individual days', () => {
		const result = groupAreaPoints(series(24), TIME_FRAME_UNITS.DAYS);

		expect(result.bucketSize).toBe(1);
		expect(result.points).toHaveLength(24);
	});

	it('sums days into weeks once the series is longer than 24 points', () => {
		const result = groupAreaPoints(series(60), TIME_FRAME_UNITS.DAYS);

		expect(result.bucketSize).toBe(7);
		expect(result.points).toHaveLength(9);
		expect(result.points[0]).toEqual({ name: 'p0', value: 7, rangeLabel: 'p0 - p6' });
		expect(result.points.at(-1)?.value).toBe(6);
	});

	it('sums a year of days into month-sized buckets', () => {
		const result = groupAreaPoints(series(365, 2), TIME_FRAME_UNITS.DAYS);

		expect(result.bucketSize).toBe(30);
		expect(result.points.length).toBeLessThanOrEqual(24);
		expect(result.points[0].value).toBeGreaterThan(50);
		expect(result.points.reduce((sum, point) => sum + point.value, 0)).toBe(730);
	});

	it('sums months into quarters once the series is longer than 24 points', () => {
		const result = groupAreaPoints(series(36, 2), TIME_FRAME_UNITS.MONTHS);

		expect(result.bucketSize).toBe(3);
		expect(result.points).toHaveLength(12);
		expect(result.points[0]).toEqual({ name: 'p0', value: 6, rangeLabel: 'p0 - p2' });
	});

	it('treats missing values as zero', () => {
		const result = groupAreaPoints(
			[
				{ name: 'a', value: 2 },
				{ name: 'b' },
				{ name: 'c', value: 3 },
			],
			TIME_FRAME_UNITS.MONTHS,
		);

		expect(result.points.map((point) => point.value)).toEqual([2, 0, 3]);
	});
});

describe('scaleAreaThreshold', () => {
	it('keeps the monthly med-day line when points are not grouped', () => {
		expect(scaleAreaThreshold(10, 1, TIME_FRAME_UNITS.MONTHS)).toBe(10);
		expect(scaleAreaThreshold(10, 1, TIME_FRAME_UNITS.DAYS)).toBe(10);
	});

	it('scales the med-day line with the grouped period', () => {
		expect(scaleAreaThreshold(10, 7, TIME_FRAME_UNITS.DAYS)).toBe(2);
		expect(scaleAreaThreshold(10, 30, TIME_FRAME_UNITS.DAYS)).toBe(10);
		expect(scaleAreaThreshold(10, 3, TIME_FRAME_UNITS.MONTHS)).toBe(30);
	});
});
