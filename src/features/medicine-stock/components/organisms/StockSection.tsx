import AddStockForm from '@/features/medicine-stock/components/molecules/AddStockForm';
import StockCard from '@/features/medicine-stock/components/molecules/StockCard';
import type { NewMedicineStock } from '@/features/medicine-stock/types/stock';
import { useMedicineStock } from '@/features/medicine-stock/hooks/use-medicine-stock';
import Skeleton from '@/shared/components/atoms/Skeleton';
import SubmitButton from '@/shared/components/atoms/SubmitButton';
import { BUTTON_TYPES } from '@/shared/constants/input/button';
import { useUser } from '@/shared/hooks/use-user';
import { useState } from 'react';

function StockSection() {
	const { items, isLoading, changeQuantity, addItem, removeItem } = useMedicineStock();
	const { medicines } = useUser();
	const [isAdding, setIsAdding] = useState(false);

	const stockedIds = new Set(items.map((item) => item.medicineId));
	const availableMedicines = (medicines ?? []).filter((medicine) => !stockedIds.has(medicine.id));

	const addStock = async (draft: NewMedicineStock) => {
		await addItem(draft);
		setIsAdding(false);
	};

	return (
		<div className='grid gap-4'>
			{isLoading && items.length === 0 && <Skeleton className='h-28 w-full' />}
			{!isLoading && items.length === 0 && (medicines?.length ?? 0) > 0 && (
				<p className='text-sm text-white/55'>Nothing at home yet.</p>
			)}
			<ul className='grid gap-4 sm:grid-cols-2'>
				{items.map((item) => (
					<li key={item.id} className='min-w-0'>
						<StockCard item={item} onChangeQuantity={changeQuantity} onRemove={removeItem} />
					</li>
				))}
			</ul>
			{!isLoading && availableMedicines.length > 0 && !isAdding && (
				<div className='flex justify-start'>
					<SubmitButton
						type={BUTTON_TYPES.BUTTON}
						label='Add what you have at home'
						variant='secondary'
						onClick={() => setIsAdding(true)}
					/>
				</div>
			)}
			{!isLoading && availableMedicines.length > 0 && isAdding && (
				<AddStockForm
					medicines={availableMedicines}
					onAdd={addStock}
					onCancel={() => setIsAdding(false)}
				/>
			)}
			{!isLoading && medicines !== null && availableMedicines.length === 0 && (
				<p className='text-sm text-white/55'>
					{medicines.length
						? 'Every medicine you track is already listed.'
						: 'Add a medicine in the calendar before tracking it at home.'}
				</p>
			)}
		</div>
	);
}

export default StockSection;
