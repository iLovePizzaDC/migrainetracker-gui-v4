import { TIME_FRAME_UNITS } from '@/shared/constants/chart-cards/cards';
import type { TimeFrameUnit } from '@/shared/types/card';
import type { ChartData } from '@/shared/types/chart';
import {
	DAY_BUCKETS,
	DAYS_PER_MONTH,
	MAX_POINTS,
	MONTH_BUCKETS,
} from '../constants/group-area-points';
import type { GroupedAreaSeries } from '../types/group-area-points';

const bucketSizeFor = (length: number, unit: TimeFrameUnit): number => {
	if (length <= MAX_POINTS) return 1;

	const candidates = unit === TIME_FRAME_UNITS.DAYS ? DAY_BUCKETS : MONTH_BUCKETS;
	const fit = candidates.find((size) => Math.ceil(length / size) <= MAX_POINTS);

	return fit ?? Math.ceil(length / MAX_POINTS);
};

const toNumber = (value: number | string | undefined): number => {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : 0;
};

const roundValue = (value: number): number => Math.round(value * 100) / 100;

const splitEvenly = (data: ChartData, bucketSize: number): ChartData[] => {
	const bucketCount = Math.ceil(data.length / bucketSize);
	const baseSize = Math.floor(data.length / bucketCount);
	let remainder = data.length % bucketCount;
	const buckets: ChartData[] = [];
	let cursor = 0;

	for (let index = 0; index < bucketCount; index++) {
		const size = baseSize + (remainder > 0 ? 1 : 0);
		if (remainder > 0) remainder -= 1;
		buckets.push(data.slice(cursor, cursor + size));
		cursor += size;
	}

	return buckets;
};

export function groupAreaPoints(data: ChartData, unit: TimeFrameUnit): GroupedAreaSeries {
	const bucketSize = bucketSizeFor(data.length, unit);

	if (bucketSize === 1) {
		return {
			bucketSize,
			points: data.map((point) => {
				const name = String(point.name);
				return { name, value: toNumber(point.value), rangeLabel: name };
			}),
		};
	}

	const points = splitEvenly(data, bucketSize).map((bucket) => {
		const start = String(bucket[0].name);
		const end = String(bucket[bucket.length - 1].name);
		const value = bucket.reduce((sum, point) => sum + toNumber(point.value), 0);

		return {
			name: start,
			value: roundValue(value),
			rangeLabel: start === end ? start : `${start} - ${end}`,
		};
	});

	return { points, bucketSize };
}

export function scaleAreaThreshold(
	threshold: number,
	bucketSize: number,
	unit: TimeFrameUnit,
): number {
	if (bucketSize <= 1) return threshold;

	const periods = unit === TIME_FRAME_UNITS.DAYS ? bucketSize / DAYS_PER_MONTH : bucketSize;
	return Math.max(1, Math.round(threshold * periods));
}
