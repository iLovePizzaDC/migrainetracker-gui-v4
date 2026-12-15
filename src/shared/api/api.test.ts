import { api } from '@/shared/api/api';
import * as userApi from '@/shared/api/user.api';
import { GOOGLE_TOKEN_EXPIRED } from '@/shared/constants/api/exceptions';
import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/shared/api/user.api', () => ({
	fetchUserLogout: vi.fn(() => Promise.resolve()),
	fetchUserLogin: vi.fn(),
	fetchUserInformation: vi.fn(),
}));

const unauthorized = (
	config: InternalAxiosRequestConfig,
	data: unknown,
): AxiosError => {
	return new AxiosError(
		'Request failed with status code 401',
		'ERR_BAD_REQUEST',
		config,
		null,
		{
			data,
			status: 401,
			statusText: 'Unauthorized',
			headers: {},
			config,
		},
	);
};

describe('api auth failures', () => {
	const originalAdapter = api.defaults.adapter;

	beforeEach(() => {
		vi.mocked(userApi.fetchUserLogout).mockClear();
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});

	afterEach(() => {
		api.defaults.adapter = originalAdapter;
		vi.restoreAllMocks();
	});

	it('logs the user out when the Google token is no longer valid', async () => {
		api.defaults.adapter = async (config) => {
			throw unauthorized(config, { error: GOOGLE_TOKEN_EXPIRED });
		};

		await expect(api.get('MigraineEvents')).rejects.toBeInstanceOf(AxiosError);
		expect(userApi.fetchUserLogout).toHaveBeenCalledOnce();
	});

	it('logs the user out when the session cannot be refreshed', async () => {
		api.defaults.adapter = async (config) => {
			if (config.url?.includes('auth/refresh')) {
				throw unauthorized(config, {});
			}

			throw unauthorized(config, {});
		};

		await expect(api.get('MigraineEvents')).rejects.toBeInstanceOf(AxiosError);
		expect(userApi.fetchUserLogout).toHaveBeenCalledOnce();
	});

	it('does not log the user out when sign-in itself is rejected', async () => {
		api.defaults.adapter = async (config) => {
			throw unauthorized(config, {});
		};

		await expect(api.post('auth/google', { code: 'abc' })).rejects.toBeInstanceOf(AxiosError);
		expect(userApi.fetchUserLogout).not.toHaveBeenCalled();
	});

	it('does not log the user out for other server errors', async () => {
		api.defaults.adapter = async (config) => {
			throw new AxiosError('Request failed with status code 500', 'ERR_BAD_RESPONSE', config, null, {
				data: { message: 'unavailable' },
				status: 500,
				statusText: 'Internal Server Error',
				headers: {},
				config,
			} as AxiosResponse);
		};

		await expect(api.get('MigraineEvents')).rejects.toBeInstanceOf(AxiosError);
		expect(userApi.fetchUserLogout).not.toHaveBeenCalled();
	});
});
