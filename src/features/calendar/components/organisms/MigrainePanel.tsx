import MigrainePanelHeader from '@/features/calendar/components/molecules/content/MigrainePanelHeader';
import Durations from '@/features/calendar/components/molecules/forms/Durations';
import Intensity from '@/features/calendar/components/molecules/forms/Intensity';
import Medicine from '@/features/calendar/components/molecules/forms/Medicine';
import Midas from '@/features/calendar/components/molecules/forms/Midas';
import Symptoms from '@/features/calendar/components/molecules/forms/Symptoms';
import MigrainePanelActions from '@/features/calendar/components/molecules/MigrainePanelActions';
import { useMigrainePanel } from '@/features/calendar/hooks/use-migraine-panel';
import type { Entry } from '@/features/calendar/types/calendar';
import Reveal from '@/shared/components/atoms/Reveal';
import SubmitButton from '@/shared/components/atoms/SubmitButton';
import { FEEDBACK_TYPES } from '@/shared/constants/button/feedback';
import { BUTTON_TYPES } from '@/shared/constants/input/button';

interface IMigrainePanel {
	date: Date;
	onClose: () => void;
	isOpen: boolean;
	prefilled?: Entry | null;
	disabled?: boolean;
	canDelete?: boolean;
}

function MigrainePanel({
	date,
	onClose,
	isOpen,
	prefilled = null,
	disabled = false,
	canDelete = false,
}: IMigrainePanel) {
	const {
		areInputsDisabled,
		setAreInputsDisabled,
		cacheFeedback,
		saveFeedback,
		deleteFeedback,
		isConfirmingDelete,
		isLoading,
		form,
		updateForm,
		showMedicine,
		submitNewEntry,
		saveNewEntry,
		cancelEdit,
		requestDelete,
	} = useMigrainePanel(date, onClose, disabled, prefilled);

	const inputsDisabled = areInputsDisabled || isLoading;

	return (
		<Reveal open={isOpen} data-testid='migraine-panel-reveal'>
			<div data-testid='migraine-panel' className='glass-panel mx-auto max-w-5xl card-padding'>
				<div className='space-y-5'>
					<MigrainePanelHeader
						date={date}
						onClose={onClose}
						prefilled={prefilled}
						areInputsDisabled={areInputsDisabled}
						setAreInputsDisabled={(next) => {
							if (next) cancelEdit();
							else setAreInputsDisabled(false);
						}}
						isLoading={isLoading}
					/>
					<div className='grid items-start gap-x-8 gap-y-5 lg:grid-cols-2'>
						<Durations
							durations={form.durations}
							onChange={(durations) => updateForm('durations', durations)}
							disabled={inputsDisabled}
						/>
						<Intensity
							intensity={form.intensity}
							onChange={(intensity) => updateForm('intensity', intensity)}
							disabled={inputsDisabled}
						/>
						<Symptoms
							symptoms={form.symptoms}
							onChange={(symptoms) => updateForm('symptoms', symptoms)}
							disabled={inputsDisabled}
						/>
						{showMedicine && (
							<Medicine
								medicines={form.medicines}
								onChange={(medicines) => updateForm('medicines', medicines)}
								disabled={inputsDisabled}
							/>
						)}
						<Midas
							midas={form.midas}
							onChange={(midas) => updateForm('midas', midas)}
							disabled={inputsDisabled}
						/>
					</div>
					{(canDelete || !areInputsDisabled) && (
						<div className='space-y-3 border-t border-white/[0.06] pt-5'>
							<div className='flex flex-wrap items-center gap-3'>
								{canDelete && (
									<SubmitButton
										type={BUTTON_TYPES.BUTTON}
										label={isConfirmingDelete ? 'Confirm delete' : 'Delete'}
										onClick={requestDelete}
										variant='secondary'
										loading={isLoading}
										disabled={isLoading}
										feedback={deleteFeedback}
										className='mr-auto'
									/>
								)}
								{!areInputsDisabled && (
									<div className={canDelete ? undefined : 'ml-auto'}>
										<MigrainePanelActions
											cacheFeedback={cacheFeedback}
											saveFeedback={saveFeedback}
											isLoading={isLoading}
											saveNewEntry={saveNewEntry}
											submitNewEntry={submitNewEntry}
										/>
									</div>
								)}
							</div>
							{canDelete && deleteFeedback === FEEDBACK_TYPES.ERROR && (
								<p className='form-error' role='alert'>
									Could not delete this day.
								</p>
							)}
						</div>
					)}
				</div>
			</div>
		</Reveal>
	);
}

export default MigrainePanel;
