import { useCalendar } from '@/features/calendar/hooks/use-calendar';
import { useMedicineStock } from '@/features/medicine-stock/hooks/use-medicine-stock';
import { fetchDeleteMigraineEvent, fetchNewEntry } from '@/shared/api/migraine.api';
import { formatDateToUs } from '@/shared/utils/date';
import { FEEDBACK_TYPES, type FeedbackType } from '@/shared/constants/button/feedback';
import type { Entry } from '@/features/calendar/types/calendar';
import { useEffect, useRef, useState } from 'react';
import { getInitialFormState } from '@/features/calendar/utils/migraine-panel';
import { ENTRY_STORAGE_KEY } from '@/features/calendar/constants/calendar';

export function useMigrainePanel(
	date: Date,
	onClose: () => void,
	disabled: boolean,
	prefilled?: Entry | null,
) {
	const { refetchEvents } = useCalendar();
	const { reloadStock } = useMedicineStock();

	const [form, setForm] = useState<Entry>(() => getInitialFormState(prefilled));
	const [areInputsDisabled, setAreInputsDisabled] = useState(disabled);
	const [cacheFeedback, setCacheFeedback] = useState<FeedbackType>(FEEDBACK_TYPES.NULL);
	const [saveFeedback, setSaveFeedback] = useState<FeedbackType>(FEEDBACK_TYPES.NULL);
	const [deleteFeedback, setDeleteFeedback] = useState<FeedbackType>(FEEDBACK_TYPES.NULL);
	const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [prevDate, setPrevDate] = useState(date);
	const [prevDisabled, setPrevDisabled] = useState(disabled);
	const [prevPrefilled, setPrevPrefilled] = useState(prefilled);
	const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	const clearCloseTimer = () => {
		if (closeTimer.current === null) return;
		clearTimeout(closeTimer.current);
		closeTimer.current = null;
	};

	useEffect(() => {
		return () => {
			if (closeTimer.current === null) return;
			clearTimeout(closeTimer.current);
			closeTimer.current = null;
		};
	}, [date]);

	if (
		date.getTime() !== prevDate.getTime() ||
		disabled !== prevDisabled ||
		prefilled !== prevPrefilled
	) {
		setPrevDate(date);
		setPrevDisabled(disabled);
		setPrevPrefilled(prefilled);
		setAreInputsDisabled(disabled);
		setCacheFeedback(FEEDBACK_TYPES.NULL);
		setSaveFeedback(FEEDBACK_TYPES.NULL);
		setDeleteFeedback(FEEDBACK_TYPES.NULL);
		setIsConfirmingDelete(false);
		setForm(getInitialFormState(prefilled));
	}

	const showMedicine = !prefilled || !areInputsDisabled || form.medicines.length > 0;

	const updateForm = <K extends keyof Entry>(key: K, value: Entry[K]) => {
		setForm((prev) => ({
			...prev,
			[key]: value,
		}));
	};

	const submitNewEntry = async () => {
		clearCloseTimer();

		try {
			setIsLoading(true);

			await fetchNewEntry(
				formatDateToUs(date),
				form.durations,
				form.intensity,
				form.symptoms,
				form.medicines,
				form.midas,
			);

			setSaveFeedback(FEEDBACK_TYPES.SUCCESS);

			await refetchEvents();
			await reloadStock();

			onClose();
		} catch (err) {
			console.error(err);
			setSaveFeedback(FEEDBACK_TYPES.ERROR);
		} finally {
			setIsLoading(false);
		}
	};

	const deleteEntry = async () => {
		try {
			setIsLoading(true);
			setDeleteFeedback(FEEDBACK_TYPES.NULL);

			await fetchDeleteMigraineEvent(formatDateToUs(date));
			await refetchEvents();
			await reloadStock();

			onClose();
		} catch (err) {
			console.error(err);
			setDeleteFeedback(FEEDBACK_TYPES.ERROR);
			setIsConfirmingDelete(false);
		} finally {
			setIsLoading(false);
		}
	};

	const requestDelete = () => {
		if (!isConfirmingDelete) {
			setDeleteFeedback(FEEDBACK_TYPES.NULL);
			setIsConfirmingDelete(true);
			return;
		}

		void deleteEntry();
	};

	const cancelEdit = () => {
		setAreInputsDisabled(true);
		setCacheFeedback(FEEDBACK_TYPES.NULL);
		setSaveFeedback(FEEDBACK_TYPES.NULL);
		setDeleteFeedback(FEEDBACK_TYPES.NULL);
		setIsConfirmingDelete(false);
		if (prefilled) setForm(getInitialFormState(prefilled));
	};

	const saveNewEntry = () => {
		try {
			localStorage.setItem(
				ENTRY_STORAGE_KEY,
				JSON.stringify({
					date,
					...form,
				}),
			);

			setCacheFeedback(FEEDBACK_TYPES.SUCCESS);
			clearCloseTimer();
			closeTimer.current = setTimeout(() => {
				closeTimer.current = null;
				onClose();
			}, 500);
		} catch (err) {
			console.error(err);
			setCacheFeedback(FEEDBACK_TYPES.ERROR);
		}
	};

	return {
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
	} as const;
}
