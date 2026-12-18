import { MedicineStockProvider } from '@/features/medicine-stock/hooks/medicine-stock-provider';
import { useMedicineStock } from '@/features/medicine-stock/hooks/use-medicine-stock';
import {
	fetchMedicineStock,
	fetchMedicineStockDelete,
	fetchMedicineStockPatch,
	fetchMedicineStockPost,
} from '@/shared/api/medicine-stock.api';
import { MEDICINE_TYPES } from '@/shared/constants/user/medicine';
import { useUser } from '@/shared/hooks/use-user';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios, { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/api/medicine-stock.api');
vi.mock('@/shared/hooks/use-user', () => ({
	useUser: vi.fn(),
}));

const medicines = [
	{
		id: 'med-ibu',
		name: 'Ibuprofen',
		abbreviation: 'ibu',
		type: MEDICINE_TYPES.PAINKILLER,
	},
	{
		id: 'med-suma',
		name: 'Sumatriptan',
		abbreviation: 'suma',
		type: MEDICINE_TYPES.MIGRAINE_PAINKILLER,
	},
];

function StockProbe() {
	const { items, changeQuantity, addItem, removeItem } = useMedicineStock();

	return (
		<div>
			{items.map((item) => (
				<span key={item.id}>
					{item.name} {item.quantity}
				</span>
			))}
			<button onClick={() => changeQuantity('s1', 1)}>Plus</button>
			<button
				onClick={() =>
					addItem({
						medicineId: 'med-suma',
						quantity: 2,
						lowStockAt: 5,
					})
				}
			>
				Create
			</button>
			<button onClick={() => removeItem('s1')}>Remove stock</button>
		</div>
	);
}

describe('MedicineStockProvider', () => {
	const user = userEvent.setup();

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useUser).mockReturnValue({
			user: { id: 'user-1' },
			medicines,
		} as ReturnType<typeof useUser>);
		vi.mocked(fetchMedicineStock).mockResolvedValue([
			{
				id: 's1',
				medicineId: 'med-ibu',
				quantity: 18,
				lowStockAt: 8,
			},
		]);
	});

	it('loads stock and shows the medicine name from the catalog', async () => {
		render(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		expect(await screen.findByText('Ibuprofen 18')).toBeInTheDocument();
	});

	it('patches the latest quantity once after clicking stops', async () => {
		vi.mocked(fetchMedicineStockPatch).mockResolvedValue({
			id: 's1',
			medicineId: 'med-ibu',
			quantity: 20,
			lowStockAt: 8,
		});

		render(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		expect(await screen.findByText('Ibuprofen 18')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Plus' }));
		await user.click(screen.getByRole('button', { name: 'Plus' }));

		expect(screen.getByText('Ibuprofen 20')).toBeInTheDocument();
		expect(fetchMedicineStockPatch).not.toHaveBeenCalled();

		await vi.waitFor(() => {
			expect(fetchMedicineStockPatch).toHaveBeenCalledTimes(1);
		});
		expect(fetchMedicineStockPatch).toHaveBeenCalledWith('s1', 20);
	});

	it('appends a stock row returned by the server', async () => {
		vi.mocked(fetchMedicineStockPost).mockResolvedValue({
			id: 's2',
			medicineId: 'med-suma',
			quantity: 2,
			lowStockAt: 5,
		});

		render(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		await screen.findByText('Ibuprofen 18');
		await user.click(screen.getByRole('button', { name: 'Create' }));

		expect(fetchMedicineStockPost).toHaveBeenCalledWith({
			medicineId: 'med-suma',
			quantity: 2,
			lowStockAt: 5,
		});
		expect(await screen.findByText('Sumatriptan 2')).toBeInTheDocument();
	});

	it('hides a stock row once that medicine leaves the list', async () => {
		vi.mocked(fetchMedicineStock).mockResolvedValue([
			{
				id: 's1',
				medicineId: 'med-ibu',
				quantity: 18,
				lowStockAt: 8,
			},
			{
				id: 's2',
				medicineId: 'med-suma',
				quantity: 3,
				lowStockAt: 1,
			},
		]);

		const { rerender } = render(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		expect(await screen.findByText('Ibuprofen 18')).toBeInTheDocument();
		expect(screen.getByText('Sumatriptan 3')).toBeInTheDocument();

		vi.mocked(useUser).mockReturnValue({
			user: { id: 'user-1' },
			medicines: medicines.filter((medicine) => medicine.id !== 'med-ibu'),
		} as ReturnType<typeof useUser>);

		rerender(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		expect(screen.queryByText('Ibuprofen 18')).not.toBeInTheDocument();
		expect(screen.getByText('Sumatriptan 3')).toBeInTheDocument();
	});

	it('deletes that stock row and leaves the medicine in the list', async () => {
		vi.mocked(fetchMedicineStockDelete).mockResolvedValue(undefined);

		render(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		expect(await screen.findByText('Ibuprofen 18')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Remove stock' }));

		expect(fetchMedicineStockDelete).toHaveBeenCalledWith('s1');
		expect(screen.queryByText('Ibuprofen 18')).not.toBeInTheDocument();
	});

	it('keeps the row gone when the stock is already missing', async () => {
		vi.mocked(fetchMedicineStockDelete).mockRejectedValue(
			new AxiosError('missing', '404', undefined, undefined, {
				status: 404,
				statusText: 'Not Found',
				headers: {},
				config: { headers: new axios.AxiosHeaders() },
				data: '',
			}),
		);

		render(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		expect(await screen.findByText('Ibuprofen 18')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Remove stock' }));

		expect(screen.queryByText('Ibuprofen 18')).not.toBeInTheDocument();
	});

	it('puts the row back when deleting fails', async () => {
		vi.mocked(fetchMedicineStockDelete).mockRejectedValue(new Error('offline'));

		render(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		expect(await screen.findByText('Ibuprofen 18')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Remove stock' }));

		expect(screen.getByText('Ibuprofen 18')).toBeInTheDocument();
	});

	it('cancels a pending quantity save when the row is deleted', async () => {
		vi.mocked(fetchMedicineStockDelete).mockResolvedValue(undefined);

		render(
			<MedicineStockProvider>
				<StockProbe />
			</MedicineStockProvider>,
		);

		expect(await screen.findByText('Ibuprofen 18')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Plus' }));
		await user.click(screen.getByRole('button', { name: 'Remove stock' }));

		await new Promise((resolve) => setTimeout(resolve, 500));

		expect(fetchMedicineStockPatch).not.toHaveBeenCalled();
		expect(fetchMedicineStockDelete).toHaveBeenCalledWith('s1');
	});
});
