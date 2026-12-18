import StockSection from '@/features/medicine-stock/components/organisms/StockSection';
import type { MedicineStock } from '@/features/medicine-stock/types/stock';
import { useMedicineStock } from '@/features/medicine-stock/hooks/use-medicine-stock';
import { MEDICINE_TYPES } from '@/shared/constants/user/medicine';
import { useUser } from '@/shared/hooks/use-user';
import type { Medicine } from '@/shared/types/medicine';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const items: MedicineStock[] = [
	{
		id: 'stock-ibu',
		medicineId: 'med-ibu',
		name: 'Ibuprofen',
		abbreviation: 'ibu',
		quantity: 18,
		lowStockAt: 8,
	},
	{
		id: 'stock-suma',
		medicineId: 'med-suma',
		name: 'Sumatriptan',
		abbreviation: 'suma',
		quantity: 4,
		lowStockAt: 6,
	},
	{
		id: 'stock-mcp',
		medicineId: 'med-mcp',
		name: 'Metoclopramide',
		abbreviation: 'mcp',
		quantity: 0,
		lowStockAt: 2,
	},
];

const medicines: Medicine[] = [
	...items.map((item) => ({
		id: item.medicineId,
		name: item.name,
		abbreviation: item.abbreviation,
		type: MEDICINE_TYPES.PAINKILLER,
	})),
	{
		id: 'med-nara',
		name: 'Naratriptan',
		abbreviation: 'nara',
		type: MEDICINE_TYPES.MIGRAINE_PAINKILLER,
	},
];

const changeQuantity = vi.fn();
const addItem = vi.fn().mockResolvedValue(undefined);
const removeItem = vi.fn().mockResolvedValue(undefined);

vi.mock('@/features/medicine-stock/hooks/use-medicine-stock', () => ({
	useMedicineStock: vi.fn(),
}));
vi.mock('@/shared/hooks/use-user', () => ({
	useUser: vi.fn(),
}));

describe('<StockSection />', () => {
	const user = userEvent.setup();

	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useMedicineStock).mockReturnValue({
			items,
			isLoading: false,
			changeQuantity,
			addItem,
			removeItem,
			reloadStock: vi.fn(),
		});
		vi.mocked(useUser).mockReturnValue({ medicines } as ReturnType<typeof useUser>);
	});

	it('shows the stock at home and how much is left', () => {
		render(<StockSection />);

		expect(screen.getByRole('heading', { name: 'Ibuprofen' })).toBeInTheDocument();
		expect(screen.getByText('18')).toBeInTheDocument();
		expect(screen.getAllByText('Running low')).toHaveLength(2);
		expect(screen.getAllByText('Out')).toHaveLength(2);
	});

	it('asks the server for the next quantity', async () => {
		render(<StockSection />);

		await user.click(screen.getByRole('button', { name: 'Add one Sumatriptan' }));

		expect(changeQuantity).toHaveBeenCalledWith('stock-suma', 1);

		const removeMetoclopramide = screen.getByRole('button', { name: 'Remove one Metoclopramide' });
		expect(removeMetoclopramide).toBeDisabled();
	});

	it('adds stock for a medicine that is not listed yet', async () => {
		render(<StockSection />);

		const reveal = screen.getByTestId('add-stock-reveal');
		expect(reveal).toHaveClass('grid-rows-[0fr]');
		await user.click(screen.getByRole('button', { name: 'Add what you have at home' }));
		expect(reveal).toHaveClass('grid-rows-[1fr]');
		await user.clear(screen.getByLabelText('Doses at home'));
		await user.type(screen.getByLabelText('Doses at home'), '9');
		await user.click(screen.getByRole('button', { name: 'Add' }));

		expect(addItem).toHaveBeenCalledWith({
			medicineId: 'med-nara',
			quantity: 9,
			lowStockAt: 5,
		});
		expect(reveal).toHaveClass('grid-rows-[0fr]');
	});

	it('hides the form again when adding is cancelled', async () => {
		render(<StockSection />);

		await user.click(screen.getByRole('button', { name: 'Add what you have at home' }));
		await user.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(screen.getByTestId('add-stock-reveal')).toHaveClass('grid-rows-[0fr]');
		expect(screen.getByRole('button', { name: 'Add what you have at home' })).toBeInTheDocument();
	});

	it('removes a stock row only after confirmation', async () => {
		render(<StockSection />);

		await user.click(screen.getByRole('button', { name: 'Remove Ibuprofen from stock' }));

		expect(removeItem).not.toHaveBeenCalled();

		await user.click(screen.getByRole('button', { name: 'Confirm remove Ibuprofen from stock' }));

		expect(removeItem).toHaveBeenCalledWith('stock-ibu');
	});

	it('adds a whole pack in one step', async () => {
		render(<StockSection />);

		await user.click(screen.getByRole('button', { name: 'Refill Ibuprofen' }));
		await user.type(screen.getByLabelText('Doses to add to Ibuprofen'), '12');
		await user.click(screen.getByRole('button', { name: 'Add to Ibuprofen' }));

		expect(changeQuantity).toHaveBeenCalledWith('stock-ibu', 12);
	});

	it('hides stock whose medicine left the list', () => {
		vi.mocked(useUser).mockReturnValue({
			medicines: medicines.filter((medicine) => medicine.id !== 'med-ibu'),
		} as ReturnType<typeof useUser>);

		render(<StockSection />);

		expect(screen.queryByRole('heading', { name: 'Ibuprofen' })).not.toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'Sumatriptan' })).toBeInTheDocument();
	});
});
