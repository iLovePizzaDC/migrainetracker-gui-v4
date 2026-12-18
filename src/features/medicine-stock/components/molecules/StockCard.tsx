import { doseWord, parseDoseCount, stockLevel } from '@/features/medicine-stock/utils/stock';
import type { MedicineStock } from '@/features/medicine-stock/types/stock';
import Reveal from '@/shared/components/atoms/Reveal';
import SubmitButton from '@/shared/components/atoms/SubmitButton';
import TextInput from '@/shared/components/atoms/inputs/TextInput';
import { BUTTON_TYPES } from '@/shared/constants/input/button';
import { INPUT_TYPES } from '@/shared/constants/input/input';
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
	out: 'bg-red-400/10 text-red-300',
	low: 'bg-yellow-400/10 text-yellow-200',
	ok: 'bg-emerald-400/10 text-emerald-300',
} as const;

const barClass = {
	out: 'bg-red-400/80',
	low: 'bg-yellow-400/80',
	ok: 'bg-emerald-400/80',
} as const;

const stockFill = (quantity: number, lowStockAt: number) => {
	const span = Math.max(lowStockAt * 2, 1);
	return Math.min(100, Math.round((Math.max(quantity, 0) / span) * 100));
};

function StockCard({ item, onChangeQuantity, onRemove }: IStockCard) {
	const level = stockLevel(item);
	const [isConfirmingRemove, setIsConfirmingRemove] = useState(false);
	const [isRemoving, setIsRemoving] = useState(false);
	const [isRefilling, setIsRefilling] = useState(false);
	const [refillAmount, setRefillAmount] = useState('');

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

	const dosesToAdd = parseDoseCount(refillAmount);
	const canRefill = dosesToAdd !== null && dosesToAdd > 0;

	const refill = () => {
		if (!canRefill) return;

		changeQuantity(dosesToAdd);
		setRefillAmount('');
		setIsRefilling(false);
	};

	const doseLabel = doseWord(item.quantity);

	return (
		<article className='glass-panel card-padding flex min-w-0 flex-col gap-5'>
			<div className='flex items-start justify-between gap-3'>
				<div className='min-w-0'>
					<p className='text-[11px] font-medium uppercase tracking-[0.14em] text-white/40'>
						{item.abbreviation}
					</p>
					<h2 className='mt-1 truncate text-base font-medium text-white/90'>{item.name}</h2>
				</div>
				<button
					type='button'
					aria-label={
						isConfirmingRemove
							? `Confirm remove ${item.name} from stock`
							: `Remove ${item.name} from stock`
					}
					onClick={remove}
					disabled={isRemoving}
					className='rounded-md p-1 text-white/35 transition-colors duration-200 ease-soft hover:text-red-400 disabled:opacity-40'
				>
					{isConfirmingRemove ? (
						<CheckBadgeIcon className='h-4 w-4' />
					) : (
						<TrashIcon className='h-4 w-4' />
					)}
				</button>
			</div>

			<div className='flex items-end justify-between gap-3'>
				<p className='flex items-baseline gap-2 text-white/90' aria-live='polite'>
					<span className='text-3xl font-medium tabular-nums tracking-tight'>{item.quantity}</span>
					<span className='text-sm text-white/45'>{doseLabel}</span>
				</p>
				<p className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${levelClass[level]}`}>
					{levelLabel[level]}
				</p>
			</div>

			<div className='h-1 overflow-hidden rounded-full bg-white/[0.08]' aria-hidden>
				<div
					className={`h-full rounded-full transition-[width] duration-350 ease-smooth ${barClass[level]}`}
					style={{ width: `${stockFill(item.quantity, item.lowStockAt)}%` }}
				/>
			</div>

			<div className='inline-flex w-fit items-center rounded-xl border border-white/[0.08] bg-black/20 p-1'>
				<button
					type='button'
					className='icon-btn !h-9 !w-9'
					aria-label={`Remove one ${item.name}`}
					onClick={() => changeQuantity(-1)}
					disabled={item.quantity === 0}
				>
					<MinusIcon />
				</button>
				<span className='mx-1 h-4 w-px bg-white/10' aria-hidden />
				<button
					type='button'
					className='icon-btn !h-9 !w-9'
					aria-label={`Add one ${item.name}`}
					onClick={() => changeQuantity(1)}
				>
					<PlusIcon />
				</button>
			</div>

			<div className='border-t border-white/[0.06] pt-1'>
				<button
					type='button'
					className='flex w-full items-center justify-between py-2'
					aria-expanded={isRefilling}
					aria-label={`Refill ${item.name}`}
					onClick={() => {
						setIsConfirmingRemove(false);
						setIsRefilling((open) => !open);
					}}
				>
					<span className='text-sm text-white/70'>Refill</span>
					<PlusIcon
						className={`h-4 w-4 shrink-0 text-white/50 icon-spin ${isRefilling ? 'icon-spin-open' : ''}`}
					/>
				</button>
				<Reveal open={isRefilling}>
					<form
						className='grid gap-3 pb-1 pt-2'
						inert={isRefilling ? undefined : true}
						onSubmit={(event) => {
							event.preventDefault();
							refill();
						}}
					>
						<TextInput
							id={`refill-${item.id}`}
							label={`Doses to add to ${item.name}`}
							type={INPUT_TYPES.NUMBER}
							value={refillAmount}
							onChange={(event) => setRefillAmount(event.target.value)}
							placeholder='12'
						/>
						<div className='flex justify-end'>
							<SubmitButton
								type={BUTTON_TYPES.SUBMIT}
								label={`Add to ${item.name}`}
								disabled={!canRefill}
							/>
						</div>
					</form>
				</Reveal>
			</div>
		</article>
	);
}

export default StockCard;
