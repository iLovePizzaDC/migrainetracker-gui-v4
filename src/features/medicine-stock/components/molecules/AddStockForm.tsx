import { DEFAULT_LOW_STOCK_AT } from '@/features/medicine-stock/constants/stock';
import type { NewMedicineStock } from '@/features/medicine-stock/types/stock';
import DropdownInput from '@/shared/components/atoms/inputs/DropdownInput';
import TextInput from '@/shared/components/atoms/inputs/TextInput';
import SubmitButton from '@/shared/components/atoms/SubmitButton';
import { BUTTON_TYPES } from '@/shared/constants/input/button';
import { INPUT_TYPES } from '@/shared/constants/input/input';
import type { Medicine } from '@/shared/types/medicine';
import { useMemo, useState } from 'react';

interface IAddStockForm {
	medicines: Medicine[];
	onAdd: (draft: NewMedicineStock) => Promise<void>;
	onCancel: () => void;
}

function AddStockForm({ medicines, onAdd, onCancel }: IAddStockForm) {
	const [medicineId, setMedicineId] = useState(medicines[0]?.id ?? '');
	const [quantity, setQuantity] = useState('1');
	const [error, setError] = useState('');
	const [isSaving, setIsSaving] = useState(false);

	const selectedId = medicines.some((medicine) => medicine.id === medicineId)
		? medicineId
		: (medicines[0]?.id ?? '');

	if (selectedId !== medicineId) {
		setMedicineId(selectedId);
	}

	const parsedQuantity = Number(quantity);
	const canSave = useMemo(
		() => selectedId.length > 0 && Number.isFinite(parsedQuantity) && parsedQuantity >= 0,
		[selectedId, parsedQuantity],
	);

	const save = async () => {
		if (!canSave || isSaving) return;

		try {
			setIsSaving(true);
			setError('');
			await onAdd({
				medicineId: selectedId,
				quantity: parsedQuantity,
				lowStockAt: DEFAULT_LOW_STOCK_AT,
			});
			setQuantity('1');
		} catch (saveError) {
			console.error(saveError);
			setError('Could not save this stock.');
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<form
			className='glass-panel card-padding grid gap-4'
			onSubmit={(event) => {
				event.preventDefault();
				void save();
			}}
		>
			<h2 className='text-sm font-medium text-white/80'>Add what you have at home</h2>
			<div className='grid gap-4 sm:grid-cols-2'>
				<DropdownInput
					id='stock-medicine'
					label='Medicine'
					value={selectedId}
					options={medicines.map((medicine) => ({
						label: medicine.name,
						value: medicine.id,
					}))}
					onChange={setMedicineId}
					required
				/>
				<TextInput
					id='stock-quantity'
					label='Doses at home'
					type={INPUT_TYPES.NUMBER}
					value={quantity}
					onChange={(event) => setQuantity(event.target.value)}
					placeholder='0'
					required
				/>
			</div>
			{error && (
				<p className='form-error' role='alert'>
					{error}
				</p>
			)}
			<div className='flex justify-end gap-3'>
				<SubmitButton
					type={BUTTON_TYPES.BUTTON}
					label='Cancel'
					variant='secondary'
					onClick={onCancel}
					disabled={isSaving}
				/>
				<SubmitButton
					type={BUTTON_TYPES.SUBMIT}
					label='Add'
					loading={isSaving}
					loadingLabel='Adding...'
					disabled={!canSave}
				/>
			</div>
		</form>
	);
}

export default AddStockForm;
