import App from '@/app/App.tsx';
import '@/index.css';
import { MedicineStockProvider } from '@/features/medicine-stock/hooks/medicine-stock-provider';
import { UserProvider } from '@/shared/hooks/user-provider';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import * as Sentry from '@sentry/react';

if (import.meta.env.PROD) {
	Sentry.init({
		dsn: import.meta.env.VITE_SENTRY_DSN,
		environment: import.meta.env.MODE,
		release: import.meta.env.VITE_SENTRY_RELEASE,
		integrations: [Sentry.browserTracingIntegration(), Sentry.replayIntegration()],
		tracesSampleRate: 0.2,
		replaysSessionSampleRate: 0.05,
		replaysOnErrorSampleRate: 1.0,
	});
}

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<Sentry.ErrorBoundary fallback={<p>Something went wrong... :(</p>}>
			<BrowserRouter>
				<UserProvider>
					<MedicineStockProvider>
						<App />
					</MedicineStockProvider>
				</UserProvider>
			</BrowserRouter>
		</Sentry.ErrorBoundary>
	</StrictMode>,
);
