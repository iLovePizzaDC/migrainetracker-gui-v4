import { formatStockQuantity, stockLevel } from '@/features/medicine-stock/utils/stock';
import type { MedicineStock } from '@/features/medicine-stock/types/stock';
import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';

interface IStockCard {
	item: MedicineStock;
	onChangeQuantity: (id: string, delta: number) => void;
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

function StockCard({ item, onChangeQuantity }: IStockCard) {
	const level = stockLevel(item);

	return (
		<article className='glass-panel card-padding flex min-w-0 flex-col gap-4'>
			<div className='flex items-start justify-between gap-3'>
				<div className='min-w-0'>
					<h2 className='truncate text-base font-medium text-white/90'>{item.name}</h2>
					<p className='mt-1 text-xs uppercase tracking-[0.12em] text-white/40'>
						{item.abbreviation}
					</p>
				</div>
				<p className={`shrink-0 text-xs font-medium ${levelClass[level]}`}>{levelLabel[level]}</p>
			</div>

			<p className={`text-2xl font-medium tracking-tight ${levelClass[level]}`} aria-live='polite'>
				{formatStockQuantity(item.quantity)}
			</p>

			<div className='flex gap-2'>
				<button
					type='button'
					className='icon-btn'
					aria-label={`Remove one ${item.name}`}
					onClick={() => onChangeQuantity(item.id, -1)}
					disabled={item.quantity === 0}
				>
					<MinusIcon />
				</button>
				<button
					type='button'
					className='icon-btn'
					aria-label={`Add one ${item.name}`}
					onClick={() => onChangeQuantity(item.id, 1)}
				>
					<PlusIcon />
				</button>
			</div>
		</article>
	);
}

export default StockCard;
