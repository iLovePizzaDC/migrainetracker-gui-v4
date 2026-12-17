import type { GroupedAreaPoint } from '@/features/chart-cards/types/group-area-points';
import {
	groupAreaPoints,
	scaleAreaThreshold,
} from '@/features/chart-cards/utils/group-area-points';
import { CHART_TOOLTIP_STYLE } from '@/shared/constants/style/chart-tooltip';
import { FONT_FAMILY } from '@/shared/constants/style/font';
import type { TimeFrameUnit } from '@/shared/types/card';
import type { ChartData } from '@/shared/types/chart';
import {
	Area,
	AreaChart as RAreaChart,
	ReferenceLine,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';

interface IAreaChart {
	data: ChartData;
	timeframeUnit: TimeFrameUnit;
	showThresholdLine?: boolean;
	thresholdY?: number;
}

const tooltipLabelStyle = {
	color: 'rgba(255,255,255,0.5)',
	fontFamily: FONT_FAMILY,
	fontSize: 11,
	fontWeight: 500,
	margin: 0,
};

const tooltipValueStyle = {
	color: 'rgba(255,255,255,0.85)',
	fontFamily: FONT_FAMILY,
	fontSize: 13,
	margin: '4px 0 0',
};

function AreaTooltip({
	active,
	payload,
}: {
	active?: boolean;
	payload?: ReadonlyArray<{ payload?: GroupedAreaPoint }>;
}) {
	const point = payload?.[0]?.payload;
	if (!active || !point) return null;

	return (
		<div style={CHART_TOOLTIP_STYLE}>
			<p style={tooltipLabelStyle}>{point.rangeLabel}</p>
			<p style={tooltipValueStyle}>{point.value}</p>
		</div>
	);
}

function AreaChart({ data, timeframeUnit, showThresholdLine, thresholdY }: IAreaChart) {
	const { points, bucketSize } = groupAreaPoints(data, timeframeUnit);
	const scaledThreshold =
		thresholdY == null ? undefined : scaleAreaThreshold(thresholdY, bucketSize, timeframeUnit);

	return (
		<ResponsiveContainer width='100%' height='100%'>
			<RAreaChart data={points} margin={{ top: 12, right: 8, left: 8, bottom: 0 }}>
				<defs>
					<linearGradient id='colorArea' x1='0' y1='0' x2='0' y2='1'>
						<stop offset='5%' stopColor='#ffffff' stopOpacity={0.25} />
						<stop offset='95%' stopColor='#ffffff' stopOpacity={0} />
					</linearGradient>
				</defs>

				<XAxis
					dataKey='name'
					tick={{ fill: 'rgba(255,255,255,0.4)', fontFamily: FONT_FAMILY, fontSize: 11 }}
					axisLine={false}
					tickLine={false}
					interval={Math.floor(points.length / 5)}
				/>

				<YAxis
					width={32}
					tick={{ fill: 'rgba(255,255,255,0.4)', fontFamily: FONT_FAMILY, fontSize: 11 }}
					axisLine={false}
					tickLine={false}
				/>

				{showThresholdLine && scaledThreshold && (
					<ReferenceLine
						y={scaledThreshold}
						stroke='rgba(255,100,100,0.6)'
						strokeDasharray='4 4'
						strokeWidth={1}
					/>
				)}

				<Tooltip
					content={<AreaTooltip />}
					cursor={{ stroke: 'rgba(255,255,255,0.15)', strokeWidth: 1 }}
				/>

				<Area
					type='monotone'
					dataKey='value'
					stroke='rgba(255,255,255,0.85)'
					fill='url(#colorArea)'
					fillOpacity={1}
					strokeWidth={1.5}
					isAnimationActive
				/>
			</RAreaChart>
		</ResponsiveContainer>
	);
}

export default AreaChart;
