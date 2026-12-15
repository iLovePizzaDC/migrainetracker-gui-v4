import { fetchUserInformation, fetchUserLogin } from '@/shared/api/user.api';
import type { UserResponse } from '@/shared/api/types/user';
import type { User } from '@/shared/types/user';
import { useEffect, useState } from 'react';

const loginAttempts = new Map<string, Promise<UserResponse>>();

function loginOnce(code: string): Promise<UserResponse> {
	const existing = loginAttempts.get(code);
	if (existing) {
		return existing;
	}

	const attempt = fetchUserLogin(code).finally(() => {
		loginAttempts.delete(code);
	});
	loginAttempts.set(code, attempt);
	return attempt;
}

export function useAuthCheck(setUser: (user: User | null) => void) {
	const [authChecked, setAuthChecked] = useState(false);

	useEffect(() => {
		const init = async () => {
			const code = new URLSearchParams(window.location.search).get('code');

			try {
				if (code) {
					const response = await loginOnce(code);
					setUser(response.user);

					const url = new URL(window.location.href);
					url.search = '';
					window.history.replaceState({}, '', url.toString());
				} else {
					try {
						const me = await fetchUserInformation();
						setUser(me.user);
					} catch {
						setUser(null);
					}
				}
			} catch (error) {
				console.error('Auth check failed:', error);
				setUser(null);
			} finally {
				setAuthChecked(true);
			}
		};

		init();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	return { authChecked };
}
