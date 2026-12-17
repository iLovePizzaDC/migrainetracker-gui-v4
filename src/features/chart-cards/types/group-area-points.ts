export type GroupedAreaPoint = {
	name: string;
	value: number;
	rangeLabel: string;
};

export type GroupedAreaSeries = {
	points: GroupedAreaPoint[];
	bucketSize: number;
};
