import { STOCK_QUANTITY_SAVE_DELAY } from '@/features/medicine-stock/constants/stock';
import { MedicineStockContext } from '@/features/medicine-stock/context/medicine-stock-context';
import type { MedicineStock, NewMedicineStock } from '@/features/medicine-stock/types/stock';
import { changeStockQuantity } from '@/features/medicine-stock/utils/stock';
import {
	fetchMedicineStock,
	fetchMedicineStockDelete,
	fetchMedicineStockPatch,
	fetchMedicineStockPost,
	type MedicineStockResponse,
} from '@/shared/api/medicine-stock.api';
import { useUser } from '@/shared/hooks/use-user';
import { debounce, type Debounced } from '@/shared/utils/debounce';
import axios from 'axios';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

const EMPTY_STOCKS: MedicineStockResponse[] = [];

const withMedicineLabels = (
	stocks: MedicineStockResponse[],
	medicines: { id: string; name: string; abbreviation: string }[] | null,
): MedicineStock[] =>
	stocks.map((stock) => {
		const medicine = medicines?.find((item) => item.id === stock.medicineId);

		return {
			...stock,
			name: medicine?.name ?? 'Unknown medicine',
			abbreviation: medicine?.abbreviation ?? '',
		};
	});

export const MedicineStockProvider = ({ children }: { children: ReactNode }) => {
	const { user, medicines } = useUser();

	const [record, setRecord] = useState<{
		userId: string;
		stocks: MedicineStockResponse[];
	} | null>(null);

	const stocksRef = useRef<MedicineStockResponse[]>([]);
	const saves = useRef(new Map<string, Debounced<[number]>>());

	const userId = user?.id ?? null;
	const stocks = record?.userId === userId ? record.stocks : EMPTY_STOCKS;
	const isLoading = userId !== null && record?.userId !== userId;

	const readStock = useCallback(async () => {
		await Promise.all([...saves.current.values()].map((save) => save.flush()));
		return fetchMedicineStock();
	}, []);

	const applyStock = useCallback((nextUserId: string, next: MedicineStockResponse[]) => {
		stocksRef.current = next;
		setRecord({ userId: nextUserId, stocks: next });
	}, []);

	const reloadStock = useCallback(async () => {
		if (!userId) {
			for (const save of saves.current.values()) save.cancel();
			return;
		}

		try {
			applyStock(userId, await readStock());
		} catch (error) {
			console.error('Failed to load medicine stock:', error);
			applyStock(userId, []);
		}
	}, [applyStock, readStock, userId]);

	const reloadStockRef = useRef(reloadStock);

	useEffect(() => {
		reloadStockRef.current = reloadStock;
	}, [reloadStock]);

	useEffect(() => {
		if (!userId) {
			for (const save of saves.current.values()) save.cancel();
			return;
		}

		let cancelled = false;

		readStock()
			.then((next) => {
				if (!cancelled) applyStock(userId, next);
			})
			.catch((error: unknown) => {
				console.error('Failed to load medicine stock:', error);
				if (!cancelled) applyStock(userId, []);
			});

		return () => {
			cancelled = true;
		};
	}, [applyStock, readStock, userId]);

	const changeQuantity = useCallback(
		(id: string, delta: number) => {
			const current = stocksRef.current.find((item) => item.id === id);
			if (!current) return;

			const quantity = Math.max(0, current.quantity + delta);
			if (quantity === current.quantity) return;

			const next = changeStockQuantity(stocksRef.current, id, delta);
			if (!userId) return;
			applyStock(userId, next);

			let save = saves.current.get(id);
			if (!save) {
				save = debounce((nextQuantity: number) => {
					return fetchMedicineStockPatch(id, nextQuantity).catch((error) => {
						console.error('Failed to update medicine stock:', error);
						const saved = stocksRef.current.find((item) => item.id === id);
						if (saved?.quantity === nextQuantity) void reloadStockRef.current();
					});
				}, STOCK_QUANTITY_SAVE_DELAY);
				saves.current.set(id, save);
			}

			save(quantity);
		},
		[applyStock, userId],
	);

	useEffect(() => {
		const pending = saves.current;
		return () => {
			for (const save of pending.values()) save.cancel();
		};
	}, []);

	const addItem = useCallback(
		async (draft: NewMedicineStock) => {
			if (!userId) return;

			const created = await fetchMedicineStockPost(draft);
			applyStock(userId, [...stocksRef.current, created]);
		},
		[applyStock, userId],
	);

	const removeItem = useCallback(
		async (id: string) => {
			if (!userId) return;

			const current = stocksRef.current.find((item) => item.id === id);
			if (!current) return;

			saves.current.get(id)?.cancel();
			saves.current.delete(id);
			applyStock(
				userId,
				stocksRef.current.filter((item) => item.id !== id),
			);

			try {
				await fetchMedicineStockDelete(id);
			} catch (error) {
				if (axios.isAxiosError(error) && error.response?.status === 404) return;

				console.error('Failed to delete medicine stock:', error);
				if (!stocksRef.current.some((item) => item.id === id)) {
					applyStock(userId, [...stocksRef.current, current]);
				}
			}
		},
		[applyStock, userId],
	);

	const items = useMemo(() => {
		const labeled = withMedicineLabels(stocks, medicines);
		if (medicines === null || medicines.length === 0) return labeled;

		const medicineIds = new Set(medicines.map((medicine) => medicine.id));
		return labeled.filter((item) => medicineIds.has(item.medicineId));
	}, [stocks, medicines]);

	return (
		<MedicineStockContext.Provider
			value={{ items, isLoading, changeQuantity, addItem, removeItem, reloadStock }}
		>
			{children}
		</MedicineStockContext.Provider>
	);
};
