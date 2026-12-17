import type {
	EffectivenessType,
	IntensityType,
	SymptomType,
} from '@/shared/constants/event/event-details';
import type { ChartType } from '@/shared/types/chart';

type EventCreator = {
	email: string;
	self: boolean;
};

type EventOrganizer = {
	email: string;
	self: boolean;
};

type EventStartEnd = {
	date: string;
	timeZone: string | null;
};

export type Filter = {
	duration?: string;
	intensity?: string;
	symptoms?: string;
	medicines?: string;
	effectiveness?: string;
};

export type MigraineEventDescription = {
	duration: { start: string | number; end: string | number }[];
	intensity: IntensityType;
	symptoms: SymptomType[];
	medicine: Record<string, number>;
	effectiveness: Record<string, EffectivenessType>;
	midas?: {
		workMissed?: boolean;
		workImpaired?: boolean;
		choresMissed?: boolean;
		choresImpaired?: boolean;
		socialMissed?: boolean;
	};
};

export type ProphylaxisEventDescription = {
	medication: string;
	dose: string;
};

export type RawEventResponse = {
	kind: string;
	etag: string;
	id: string;
	status: string;
	htmlLink: string;
	created: string;
	updated: string;
	summary: string;
	description: MigraineEventDescription | ProphylaxisEventDescription;
	visibility: string;
	colorId: string;
	creator: EventCreator;
	organizer: EventOrganizer;
	transparency: string;
	sequence: string;
	reminders: {
		useDefault: boolean;
	};
	eventType: string;
	start: EventStartEnd;
	end: EventStartEnd;
	recurrence: string[] | null;
	icalUID: string;
};

export type RawAreaChartResponse = {
	dataPoints: number[];
	labels: string[];
	type: ChartType;
};
