import { renderHook, act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useTooltip } from '@/features/calendar/hooks/use-tooltip';

const originalInnerWidth = window.innerWidth;

function setInnerWidth(value: number) {
	Object.defineProperty(window, 'innerWidth', {
		configurable: true,
		value,
	});
}

function mockRect(
	element: HTMLElement,
	rect: Pick<DOMRect, 'top' | 'bottom' | 'left' | 'width' | 'height' | 'right'>,
) {
	vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
		...rect,
		x: rect.left,
		y: rect.top,
		toJSON: () => {},
	});
}

function mockPopup(width: number) {
	const popup = document.createElement('div');
	Object.defineProperty(popup, 'offsetWidth', { configurable: true, value: width });
	return popup;
}

function renderTooltip(anchor: HTMLElement | null, popup: HTMLElement | null, open: boolean) {
	const anchorRef = { current: anchor };
	const popupRef = { current: popup };

	return renderHook(() => useTooltip(anchorRef, popupRef, open));
}

describe('useTooltip', () => {
	afterEach(() => {
		setInnerWidth(originalInnerWidth);
	});

	it('returns initial coordinates when tooltip is closed', () => {
		const { result } = renderTooltip(null, null, false);

		expect(result.current.coords).toEqual({
			top: 0,
			left: 0,
			arrowLeft: 0,
		});
	});

	it('places the tooltip under the anchor', () => {
		setInnerWidth(1024);

		const anchor = document.createElement('span');
		const popup = mockPopup(120);

		mockRect(anchor, {
			top: 100,
			bottom: 150,
			left: 200,
			width: 100,
			height: 50,
			right: 300,
		});

		const { result } = renderTooltip(anchor, popup, true);

		expect(result.current.coords).toEqual({
			top: 154,
			left: 190,
			arrowLeft: 60,
		});
	});

	it('updates coordinates on scroll', () => {
		setInnerWidth(1024);

		const anchor = document.createElement('span');
		const popup = mockPopup(100);

		const getBoundingClientRect = vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
			top: 100,
			bottom: 150,
			left: 200,
			width: 100,
			height: 50,
			right: 300,
			x: 200,
			y: 100,
			toJSON: () => {},
		});

		const { result } = renderTooltip(anchor, popup, true);

		expect(result.current.coords).toEqual({
			top: 154,
			left: 200,
			arrowLeft: 50,
		});

		getBoundingClientRect.mockReturnValue({
			top: 200,
			bottom: 250,
			left: 300,
			width: 200,
			height: 50,
			right: 500,
			x: 300,
			y: 200,
			toJSON: () => {},
		});

		act(() => {
			window.dispatchEvent(new Event('scroll'));
		});

		expect(result.current.coords).toEqual({
			top: 254,
			left: 350,
			arrowLeft: 50,
		});
	});

	it('updates coordinates on resize', () => {
		setInnerWidth(1024);

		const anchor = document.createElement('span');
		const popup = mockPopup(100);

		const getBoundingClientRect = vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue({
			top: 100,
			bottom: 150,
			left: 200,
			width: 100,
			height: 50,
			right: 300,
			x: 200,
			y: 100,
			toJSON: () => {},
		});

		const { result } = renderTooltip(anchor, popup, true);

		getBoundingClientRect.mockReturnValue({
			top: 300,
			bottom: 350,
			left: 400,
			width: 200,
			height: 50,
			right: 600,
			x: 400,
			y: 300,
			toJSON: () => {},
		});

		act(() => {
			window.dispatchEvent(new Event('resize'));
		});

		expect(result.current.coords).toEqual({
			top: 354,
			left: 450,
			arrowLeft: 50,
		});
	});

	it('does not calculate coordinates when closed', () => {
		const anchor = document.createElement('span');
		const getBoundingClientRect = vi.spyOn(anchor, 'getBoundingClientRect');

		renderTooltip(anchor, mockPopup(100), false);

		expect(getBoundingClientRect).not.toHaveBeenCalled();
	});

	it('keeps an edge day tooltip next to that day on a narrow viewport', () => {
		setInnerWidth(390);

		const anchor = document.createElement('span');
		mockRect(anchor, {
			top: 100,
			bottom: 132,
			left: 35,
			width: 32,
			height: 32,
			right: 67,
		});

		const { result } = renderTooltip(anchor, mockPopup(140), true);

		expect(result.current.coords.left).toBe(16);
		expect(result.current.coords.arrowLeft).toBe(35);
	});

	it('shifts the panel inward but keeps the arrow on the anchor', () => {
		setInnerWidth(360);

		const anchor = document.createElement('span');
		mockRect(anchor, {
			top: 100,
			bottom: 150,
			left: 0,
			width: 20,
			height: 50,
			right: 20,
		});

		const { result } = renderTooltip(anchor, mockPopup(100), true);

		expect(result.current.coords.left).toBe(16);
		expect(result.current.coords.arrowLeft).toBe(16);
	});
});
