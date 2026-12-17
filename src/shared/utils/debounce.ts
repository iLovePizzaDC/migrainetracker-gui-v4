export type Debounced<Args extends unknown[]> = ((...args: Args) => void) & {
	cancel: () => void;
	flush: () => Promise<void>;
};

export function debounce<Args extends unknown[]>(
	fn: (...args: Args) => unknown,
	wait: number,
): Debounced<Args> {
	let timer: ReturnType<typeof setTimeout> | undefined;
	let latest: Args | undefined;
	let settled = true;
	let tail = Promise.resolve();

	const run = (args: Args): Promise<void> => {
		const execute = () => {
			try {
				return Promise.resolve(fn(...args));
			} catch (error) {
				return Promise.reject(error);
			}
		};

		const started = settled ? execute() : tail.then(execute, execute);
		settled = false;
		tail = started.then(
			() => {
				settled = true;
			},
			() => {
				settled = true;
			},
		);
		return started.then(() => undefined);
	};

	const debounced = (...args: Args) => {
		latest = args;
		if (timer !== undefined) clearTimeout(timer);
		timer = setTimeout(() => {
			timer = undefined;
			const argsToRun = latest;
			latest = undefined;
			if (argsToRun) void run(argsToRun);
		}, wait);
	};

	debounced.cancel = () => {
		if (timer !== undefined) clearTimeout(timer);
		timer = undefined;
		latest = undefined;
	};

	debounced.flush = () => {
		if (timer === undefined || latest === undefined) return tail;
		clearTimeout(timer);
		timer = undefined;
		const argsToRun = latest;
		latest = undefined;
		return run(argsToRun);
	};

	return debounced;
}
