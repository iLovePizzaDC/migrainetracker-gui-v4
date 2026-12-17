import { debounce } from '@/shared/utils/debounce';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

describe('debounce', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('waits and calls the function once with the latest arguments', () => {
		const fn = vi.fn();
		const debounced = debounce(fn, 300);

		debounced('a');
		debounced('b');

		vi.advanceTimersByTime(299);
		expect(fn).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);
		expect(fn).toHaveBeenCalledTimes(1);
		expect(fn).toHaveBeenCalledWith('b');
	});

	it('cancel drops the pending call', () => {
		const fn = vi.fn();
		const debounced = debounce(fn, 300);

		debounced('a');
		debounced.cancel();
		vi.advanceTimersByTime(300);

		expect(fn).not.toHaveBeenCalled();
	});

	it('flush runs the pending call immediately', async () => {
		const fn = vi.fn().mockResolvedValue(undefined);
		const debounced = debounce(fn, 300);

		debounced(1);
		await debounced.flush();

		expect(fn).toHaveBeenCalledTimes(1);
		expect(fn).toHaveBeenCalledWith(1);

		vi.advanceTimersByTime(300);
		expect(fn).toHaveBeenCalledTimes(1);
	});

	it('runs a later call after an earlier one has finished', async () => {
		let release: (() => void) | undefined;
		let hangNext = true;
		const fn = vi.fn<(value: string) => Promise<void>>(
			() =>
				new Promise<void>((resolve) => {
					if (!hangNext) {
						resolve();
						return;
					}
					hangNext = false;
					release = resolve;
				}),
		);
		const debounced = debounce(fn, 300);

		debounced('first');
		vi.advanceTimersByTime(300);
		expect(fn).toHaveBeenCalledTimes(1);

		debounced('second');
		const flushed = debounced.flush();
		expect(fn).toHaveBeenCalledTimes(1);

		release?.();
		await flushed;

		expect(fn).toHaveBeenCalledTimes(2);
		expect(fn).toHaveBeenLastCalledWith('second');
	});
});
