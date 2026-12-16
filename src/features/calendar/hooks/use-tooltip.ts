import { useLayoutEffect, useState, type RefObject } from 'react';

const VIEWPORT_PADDING = 16;
const ANCHOR_GAP = 4;
const ARROW_INSET = 16;

function clamp(value: number, min: number, max: number) {
	if (max < min) {
		return (min + max) / 2;
	}

	return Math.max(min, Math.min(value, max));
}

export function useTooltip(
	anchorRef: RefObject<HTMLElement | null>,
	popupRef: RefObject<HTMLElement | null>,
	open: boolean,
) {
	const [coords, setCoords] = useState({ top: 0, left: 0, arrowLeft: 0 });

	useLayoutEffect(() => {
		if (!open) return;

		function updatePosition() {
			const anchor = anchorRef.current;
			const popup = popupRef.current;

			if (!anchor || !popup) return;

			const width = popup.offsetWidth;
			if (width <= 0) return;

			const rect = anchor.getBoundingClientRect();
			const anchorCenter = rect.left + rect.width / 2;
			const available = window.innerWidth - VIEWPORT_PADDING * 2;

			const left =
				width >= available
					? Math.max(0, (window.innerWidth - width) / 2)
					: clamp(
							anchorCenter - width / 2,
							VIEWPORT_PADDING,
							window.innerWidth - VIEWPORT_PADDING - width,
						);

			const top = rect.bottom + ANCHOR_GAP;
			const arrowLeft = clamp(anchorCenter - left, ARROW_INSET, width - ARROW_INSET);

			setCoords((current) => {
				if (current.top === top && current.left === left && current.arrowLeft === arrowLeft) {
					return current;
				}

				return { top, left, arrowLeft };
			});
		}

		updatePosition();

		const popup = popupRef.current;
		const observer = new ResizeObserver(updatePosition);
		if (popup) observer.observe(popup);

		window.addEventListener('scroll', updatePosition, true);
		window.addEventListener('resize', updatePosition);

		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', updatePosition, true);
			window.removeEventListener('resize', updatePosition);
		};
	}, [open, anchorRef, popupRef]);

	return { coords };
}
