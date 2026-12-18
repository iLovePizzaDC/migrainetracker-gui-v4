import { formatStockQuantity, stockLevel } from '@/features/medicine-stock/utils/stock';
import type { MedicineStock } from '@/features/medicine-stock/types/stock';
import { CheckBadgeIcon, MinusIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface IStockCard {
	item: MedicineStock;
	onChangeQuantity: (id: string, delta: number) => void;
	onRemove: (id: string) => Promise<void>;
}

const levelLabel = {
	out: 'Out',
	low: 'Running low',
	ok: 'In stock',
} as const;

const levelClass = {
	out: 'text-red-400/90',
	low: 'text-yellow-400/90',
	ok: 'text-emerald-400/90',
} as const;

function StockCard({ item, onChangeQuantity, onRemove }: IStockCard) {
	const level = stockLevel(item);
	const [isConfirmingRemove, setIsConfirmingRemove] = useState(false);
	const [isRemoving, setIsRemoving] = useState(false);

	const changeQuantity = (delta: number) => {
		setIsConfirmingRemove(false);
		onChangeQuantity(item.id, delta);
	};

	const remove = () => {
		if (!isConfirmingRemove) {
			setIsConfirmingRemove(true);
			return;
		}

		setIsRemoving(true);
		void onRemove(item.id).finally(() => setIsRemoving(false));
	};

	return (
		<article className='glass-panel card-padding flex min-w-0 flex-col gap-4'>
			<div className='flex items-start justify-between gap-3'>
				<div className='min-w-0'>
					<h2 className='truncate text-base font-medium text-white/90'>{item.name}</h2>
					<p className='mt-1 text-xs uppercase tracking-[0.12em] text-white/40'>
						{item.abbreviation}
					</p>
				</div>
				<div className='flex shrink-0 items-center gap-2'>
					<p className={`text-xs font-medium ${levelClass[level]}`}>{levelLabel[level]}</p>
					<button
						type='button'
						aria-label={
							isConfirmingRemove
								? `Confirm remove ${item.name} from stock`
								: `Remove ${item.name} from stock`
						}
						onClick={remove}
						disabled={isRemoving}
						className='rounded-md p-1 text-white/40 transition-colors duration-200 ease-soft hover:text-red-400 disabled:opacity-40'
					>
						{isConfirmingRemove ? (
							<CheckBadgeIcon className='h-4 w-4' />
						) : (
							<TrashIcon className='h-4 w-4' />
						)}
					</button>
				</div>
			</div>

			<p className={`text-2xl font-medium tracking-tight ${levelClass[level]}`} aria-live='polite'>
				{formatStockQuantity(item.quantity)}
			</p>

			<div className='flex gap-2'>
				<button
					type='button'
					className='icon-btn'
					aria-label={`Remove one ${item.name}`}
					onClick={() => changeQuantity(-1)}
					disabled={item.quantity === 0}
				>
					<MinusIcon />
				</button>
				<button
					type='button'
					className='icon-btn'
					aria-label={`Add one ${item.name}`}
					onClick={() => changeQuantity(1)}
				>
					<PlusIcon />
				</button>
			</div>
		</article>
	);
}

export default StockCard;
