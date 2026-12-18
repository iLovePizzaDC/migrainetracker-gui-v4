import { useMedicineStock } from '@/features/medicine-stock/hooks/use-medicine-stock';
import { fetchUserMedicinesDelete } from '@/shared/api/medicine.api';
import { MEDICINE_TYPES } from '@/shared/constants/user/medicine';
import { useClickOutside } from '@/shared/hooks/use-click-outside';
import { useUser } from '@/shared/hooks/use-user';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MedicineCombobox from '@/features/calendar/components/molecules/MedicineCombobox';

const mockOnChange = vi.fn();
const mockMedLabel = 'test medicine';
const mockMedValue = 'tst_med';
const mockUserMedicines = [
	{
		name: `${mockMedLabel} 1`,
		abbreviation: `${mockMedValue}_1`,
		type: MEDICINE_TYPES.MIGRAINE_PAINKILLER,
	},
	{
		name: `${mockMedLabel} 2`,
		abbreviation: `${mockMedValue}_2`,
		type: MEDICINE_TYPES.PAINKILLER,
	},
];

vi.mock('@/shared/hooks/use-user');
vi.mock('@/shared/hooks/use-click-outside');
vi.mock('@/shared/api/medicine.api');
vi.mock('@/features/medicine-stock/hooks/use-medicine-stock', () => ({
	useMedicineStock: vi.fn(),
}));
vi.mock('@/shared/components/atoms/inputs/Combobox', () => ({
	default: vi.fn(({ selected, onChange, renderOptionActions, disabled }: any) => {
		const firstOption = { label: `${mockMedLabel} 1`, value: `${mockMedValue}_1` };
		const secondOption = { label: `${mockMedLabel} 2`, value: `${mockMedValue}_2` };

		return (
			<div data-testid='combobox'>
				<div data-testid='selected-medicines'>
					{selected.map((option: any) => (
						<span key={option.value} data-testid={`selected-${option.value}`}>
							{option.label}
						</span>
					))}
				</div>
				<div data-testid='option-actions'>{renderOptionActions?.(firstOption)}</div>
				<button data-testid='change-selection-btn' onClick={() => onChange([firstOption])}>
					Select Medicine 1
				</button>
				<button data-testid='select-both-btn' onClick={() => onChange([firstOption, secondOption])}>
					Select Medicine 1 and 2
				</button>
				{disabled && <span data-testid='disabled-indicator' />}
			</div>
		);
	}),
}));

const mockMedicines = [
	{
		medicine: {
			abbreviation: `${mockMedValue}_1`,
			label: `${mockMedLabel} 1`,
		},
		taken: 1,
		effectiveness: 0,
	},
	{
		medicine: {
			abbreviation: `${mockMedValue}_2`,
			label: `${mockMedLabel} 2`,
		},
		taken: 2,
		effectiveness: 2,
	},
];

describe('<MedicineCombobox />', () => {
	const user = userEvent.setup();

	beforeEach(() => {
		vi.clearAllMocks();

		vi.mocked(useUser).mockReturnValue({
			medicines: mockUserMedicines,
			addMedicine: vi.fn(),
			removeMedicine: vi.fn(),
		} as any);

		vi.mocked(useClickOutside).mockImplementation(() => {});
		vi.mocked(fetchUserMedicinesDelete).mockResolvedValue([]);
		vi.mocked(useMedicineStock).mockReturnValue({
			reloadStock: vi.fn().mockResolvedValue(undefined),
		} as unknown as ReturnType<typeof useMedicineStock>);
	});

	it('renders pre-selected medicines', () => {
		render(<MedicineCombobox medicines={mockMedicines} onChange={mockOnChange} />);

		expect(screen.getByTestId(`selected-${mockMedValue}_1`)).toBeInTheDocument();
		expect(screen.getByTestId(`selected-${mockMedValue}_2`)).toBeInTheDocument();
	});

	it('calls setMedicines with correct structure when selecting', async () => {
		render(<MedicineCombobox medicines={[]} onChange={mockOnChange} />);

		await user.click(screen.getByTestId('change-selection-btn'));

		expect(mockOnChange).toHaveBeenCalledWith([
			{
				medicine: { label: `${mockMedLabel} 1`, abbreviation: `${mockMedValue}_1` },
				taken: 1,
				effectiveness: 0,
			},
		]);
	});

	it('preserves taken and effectiveness for medicines that remain selected', async () => {
		const customMedicines = [
			{
				medicine: {
					abbreviation: `${mockMedValue}_1`,
					label: `${mockMedLabel} 1`,
				},
				taken: 4,
				effectiveness: 3,
			},
		];
		render(<MedicineCombobox medicines={customMedicines} onChange={mockOnChange} />);

		await user.click(screen.getByTestId('change-selection-btn'));

		expect(mockOnChange).toHaveBeenCalledWith(customMedicines);
	});

	it('keeps existing values while defaulting newly added medicines', async () => {
		const customMedicines = [
			{
				medicine: {
					abbreviation: `${mockMedValue}_1`,
					label: `${mockMedLabel} 1`,
				},
				taken: 4,
				effectiveness: 3,
			},
		];
		render(<MedicineCombobox medicines={customMedicines} onChange={mockOnChange} />);

		await user.click(screen.getByTestId('select-both-btn'));

		expect(mockOnChange).toHaveBeenCalledWith([
			customMedicines[0],
			{
				medicine: { label: `${mockMedLabel} 2`, abbreviation: `${mockMedValue}_2` },
				taken: 1,
				effectiveness: 0,
			},
		]);
	});

	it('resets deletion confirmation when changing selection', async () => {
		render(<MedicineCombobox medicines={mockMedicines} onChange={mockOnChange} />);

		const deleteBtn = screen.getByRole('button', { name: 'Delete test medicine 1' });
		await user.click(deleteBtn);

		expect(screen.getByTestId('confirm-icon')).toBeInTheDocument();

		await user.click(screen.getByTestId('change-selection-btn'));

		expect(screen.getByTestId('trash-icon')).toBeInTheDocument();
		expect(screen.queryByTestId('confirm-icon')).not.toBeInTheDocument();
	});

	it('shows trash icon by default', () => {
		render(<MedicineCombobox medicines={mockMedicines} onChange={mockOnChange} />);

		expect(screen.getByTestId('trash-icon')).toBeInTheDocument();
	});

	it('shows confirm icon after clicking trash icon', async () => {
		render(<MedicineCombobox medicines={mockMedicines} onChange={mockOnChange} />);

		const deleteBtn = screen.getByRole('button', { name: 'Delete test medicine 1' });
		await user.click(deleteBtn);

		expect(screen.getByTestId('confirm-icon')).toBeInTheDocument();
	});

	it('deletes medicine after confirming deletion', async () => {
		render(<MedicineCombobox medicines={mockMedicines} onChange={mockOnChange} />);

		const deleteBtn = screen.getByRole('button', { name: 'Delete test medicine 1' });

		await user.click(deleteBtn);
		expect(screen.getByTestId('confirm-icon')).toBeInTheDocument();

		await user.click(deleteBtn);

		const mockUseUserResult = vi.mocked(useUser).mock.results[0].value;
		expect(mockUseUserResult.removeMedicine).toHaveBeenCalledWith(`${mockMedValue}_1`);
		expect(vi.mocked(fetchUserMedicinesDelete)).toHaveBeenCalledWith(
			`${mockMedLabel} 1`,
			`${mockMedValue}_1`,
		);
		await waitFor(() => {
			expect(mockOnChange).toHaveBeenCalledWith([mockMedicines[1]]);
		});
		expect(vi.mocked(useMedicineStock)().reloadStock).toHaveBeenCalled();
	});

	it('handles delete error gracefully', async () => {
		vi.mocked(fetchUserMedicinesDelete).mockRejectedValueOnce(new Error('Delete failed'));

		render(<MedicineCombobox medicines={mockMedicines} onChange={mockOnChange} />);

		const deleteBtn = screen.getByRole('button', { name: 'Delete test medicine 1' });

		await user.click(deleteBtn);
		await user.click(deleteBtn);

		await waitFor(() => {
			expect(vi.mocked(fetchUserMedicinesDelete)).toHaveBeenCalled();
		});

		const mockUseUserResult = vi.mocked(useUser).mock.results[0].value;
		expect(mockUseUserResult.removeMedicine).toHaveBeenCalledWith(`${mockMedValue}_1`);
		expect(mockUseUserResult.addMedicine).toHaveBeenCalledWith(mockUserMedicines[0]);
		expect(mockOnChange).not.toHaveBeenCalled();
		expect(vi.mocked(useMedicineStock)().reloadStock).not.toHaveBeenCalled();
	});

	it('disables delete button while deleting', async () => {
		vi.mocked(fetchUserMedicinesDelete).mockImplementation(
			() => new Promise((resolve) => setTimeout(resolve, 100)),
		);

		render(<MedicineCombobox medicines={mockMedicines} onChange={mockOnChange} />);

		const deleteBtn = screen.getByRole('button', { name: 'Delete test medicine 1' });

		await user.click(deleteBtn);
		await user.click(deleteBtn);

		expect(deleteBtn).toBeDisabled();

		await waitFor(() => {
			expect(deleteBtn).not.toBeDisabled();
		});
	});

	it('closes deletion confirmation when clicking outside', () => {
		render(<MedicineCombobox medicines={mockMedicines} onChange={mockOnChange} />);

		const mockUseClickOutsideCall = vi.mocked(useClickOutside).mock.calls[0];
		const callback = mockUseClickOutsideCall[1];

		const deleteBtn = screen.getByRole('button', { name: 'Delete test medicine 1' });

		userEvent.click(deleteBtn);
		callback();

		expect(screen.getByTestId('trash-icon')).toBeInTheDocument();
	});

	it('disables combobox when disabled prop is true', () => {
		render(<MedicineCombobox medicines={[]} onChange={mockOnChange} disabled={true} />);

		expect(screen.getByTestId('disabled-indicator')).toBeInTheDocument();
	});
});
