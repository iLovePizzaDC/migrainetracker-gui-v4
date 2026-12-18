import AddStockForm from '@/features/medicine-stock/components/molecules/AddStockForm';
import StockCard from '@/features/medicine-stock/components/molecules/StockCard';
import type { NewMedicineStock } from '@/features/medicine-stock/types/stock';
import { useMedicineStock } from '@/features/medicine-stock/hooks/use-medicine-stock';
import { stockForListedMedicines, stockLevel } from '@/features/medicine-stock/utils/stock';
import Reveal from '@/shared/components/atoms/Reveal';
import Skeleton from '@/shared/components/atoms/Skeleton';
import { useUser } from '@/shared/hooks/use-user';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

function StockSection() {
	const { items, isLoading, changeQuantity, addItem, removeItem } = useMedicineStock();
	const { medicines } = useUser();
	const [isAdding, setIsAdding] = useState(false);

	const listedItems = stockForListedMedicines(items, medicines);
	const stockedIds = new Set(listedItems.map((item) => item.medicineId));
	const availableMedicines = (medicines ?? []).filter((medicine) => !stockedIds.has(medicine.id));
	const runningLow = listedItems.filter((item) => stockLevel(item) === 'low').length;
	const out = listedItems.filter((item) => stockLevel(item) === 'out').length;

	const addStock = async (draft: NewMedicineStock) => {
		await addItem(draft);
		setIsAdding(false);
	};

	return (
		<div className='grid gap-5'>
			{isLoading && items.length === 0 && <Skeleton className='h-28 w-full' />}
			{!isLoading && listedItems.length > 0 && (
				<dl className='grid grid-cols-3 gap-3'>
					<div className='glass-panel-soft px-4 py-3'>
						<dt className='text-xs text-white/45'>At home</dt>
						<dd className='mt-1 text-lg font-medium tabular-nums text-white/90'>{listedItems.length}</dd>
					</div>
					<div className='glass-panel-soft px-4 py-3'>
						<dt className='text-xs text-white/45'>Running low</dt>
						<dd className='mt-1 text-lg font-medium tabular-nums text-white/90'>{runningLow}</dd>
					</div>
					<div className='glass-panel-soft px-4 py-3'>
						<dt className='text-xs text-white/45'>Out</dt>
						<dd className='mt-1 text-lg font-medium tabular-nums text-white/90'>{out}</dd>
					</div>
				</dl>
			)}
			{!isLoading && listedItems.length === 0 && (medicines?.length ?? 0) > 0 && (
				<p className='text-sm text-white/55'>Nothing at home yet.</p>
			)}
			<ul className='grid gap-3 sm:grid-cols-2'>
				{listedItems.map((item) => (
					<li key={item.id} className='min-w-0'>
						<StockCard item={item} onChangeQuantity={changeQuantity} onRemove={removeItem} />
					</li>
				))}
			</ul>
			{!isLoading && availableMedicines.length > 0 && (
				<div className='glass-panel min-w-0 w-full self-start'>
					<button
						type='button'
						className='flex h-12 w-full items-center justify-between card-padding-x sm:h-14'
						aria-expanded={isAdding}
						onClick={() => setIsAdding((open) => !open)}
					>
						<span className='card-title'>Add what you have at home</span>
						<PlusIcon
							className={`h-5 w-5 shrink-0 text-white/50 icon-spin ${isAdding ? 'icon-spin-open' : ''}`}
						/>
					</button>
					<Reveal open={isAdding} data-testid='add-stock-reveal'>
						<div
							className='border-t border-white/[0.06] card-padding-x pb-3 pt-3 sm:pb-4 sm:pt-4 md:pb-6 md:pt-4'
							inert={isAdding ? undefined : true}
						>
							<AddStockForm
								medicines={availableMedicines}
								onAdd={addStock}
								onCancel={() => setIsAdding(false)}
							/>
						</div>
					</Reveal>
				</div>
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
