import type { StrengthKey } from '@/features/calendar/constants/calendar';
import type {
	EffectivenessType,
	IntensityType,
	SymptomType,
} from '@/shared/constants/event/event-details';

export type DatedEvent = {
	date: Date;
};

export type DescriptionEffectiveness = EffectivenessType;

export type MigraineDescription = {
	duration: {
		start: number;
		end: number;
	}[];
	intensity: IntensityType;
	symptoms: SymptomType[];
	medicine: Record<string, number>;
	effectiveness: Record<string, DescriptionEffectiveness>;
	midas: {
		workMissed: boolean;
		workImpaired: boolean;
		choresMissed: boolean;
		choresImpaired: boolean;
		socialMissed: boolean;
	};
};

export type MigraineEvent = {
	date: Date;
	description: MigraineDescription;
	strength: StrengthKey;
};

export type ProphylaxisDescription = {
	medication: string;
	dose: string;
};

export type ProphylaxisEvent = {
	date: Date;
	description: ProphylaxisDescription;
	recurrence: string[] | null;
};
