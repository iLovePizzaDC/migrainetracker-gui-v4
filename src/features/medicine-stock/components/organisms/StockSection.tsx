import AddStockForm from '@/features/medicine-stock/components/molecules/AddStockForm';
import StockCard from '@/features/medicine-stock/components/molecules/StockCard';
import { useMedicineStock } from '@/features/medicine-stock/hooks/use-medicine-stock';
import Skeleton from '@/shared/components/atoms/Skeleton';
import { useUser } from '@/shared/hooks/use-user';

function StockSection() {
	const { items, isLoading, changeQuantity, addItem } = useMedicineStock();
	const { medicines } = useUser();

	const stockedIds = new Set(items.map((item) => item.medicineId));
	const availableMedicines = (medicines ?? []).filter((medicine) => !stockedIds.has(medicine.id));

	return (
		<div className='grid gap-4'>
			{isLoading && items.length === 0 && <Skeleton className='h-28 w-full' />}
			{!isLoading && items.length === 0 && (medicines?.length ?? 0) > 0 && (
				<p className='text-sm text-white/55'>Nothing at home yet.</p>
			)}
			<ul className='grid gap-4 sm:grid-cols-2'>
				{items.map((item) => (
					<li key={item.id} className='min-w-0'>
						<StockCard item={item} onChangeQuantity={changeQuantity} />
					</li>
				))}
			</ul>
			{!isLoading && availableMedicines.length > 0 && (
				<AddStockForm medicines={availableMedicines} onAdd={addItem} />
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
