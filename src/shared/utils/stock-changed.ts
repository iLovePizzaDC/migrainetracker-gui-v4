type StockChangedListener = () => void | Promise<void>;

const listeners = new Set<StockChangedListener>();

export function subscribeStockChanged(listener: StockChangedListener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function notifyStockChanged() {
	return Promise.all([...listeners].map((listener) => listener()));
}
