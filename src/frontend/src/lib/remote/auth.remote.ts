import { Api } from '#consts/backend';
import { command, getRequestEvent } from '$app/server';
import { serverBackendApi } from '$lib/server/backend';
import { user_store } from '$lib/store/user.svelte';
import { z } from 'zod';

const loginSchema = z.object({
	username: z.string().min(1),
	password: z.string().min(1)
});

const ACCESS_TOKEN_MAX_AGE = 60 * 10; // 10 minutes
const REFRESH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export const login = command(loginSchema, async ({ username, password }) => {
	const { fetch, cookies, url } = getRequestEvent();

	const form = new FormData();
	form.append('username', username);
	form.append('password', password);

	const res = await fetch(`${serverBackendApi}/login`, {
		method: 'POST',
		body: form
	});

	if (!res.ok) {
		const err = await res.json().catch(() => ({}));
		throw new Error(err?.detail || 'Invalid username or password');
	}

	const data = await res.json().catch(() => ({}));
	if (!data?.access_token || !data?.refresh_token) {
		throw new Error('Failed to login');
	}

	const secure = url.protocol === 'https:';
	cookies.set('access_token', data.access_token, {
		httpOnly: true,
		secure,
		sameSite: 'lax',
		path: '/',
		maxAge: ACCESS_TOKEN_MAX_AGE
	});
	cookies.set('refresh_token', data.refresh_token, {
		httpOnly: true,
		secure,
		sameSite: 'lax',
		path: '/',
		maxAge: REFRESH_TOKEN_MAX_AGE
	});

	return { success: true };
});

export const refresh = command(async () => {
	const { fetch, cookies, url } = getRequestEvent();

	const refreshToken = cookies.get('refresh_token');
	if (!refreshToken) throw new Error('No refresh token');

	const res = await fetch(`${serverBackendApi}/refresh`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ refresh_token: refreshToken })
	});

	if (!res.ok) {
		cookies.delete('access_token', { path: '/' });
		cookies.delete('refresh_token', { path: '/' });
		throw new Error('Session expired');
	}

	const data = await res.json().catch(() => ({}));
	if (!data?.access_token || !data?.refresh_token) {
		throw new Error('Invalid refresh response');
	}

	const secure = url.protocol === 'https:';
	cookies.set('access_token', data.access_token, {
		httpOnly: true,
		secure,
		sameSite: 'lax',
		path: '/',
		maxAge: ACCESS_TOKEN_MAX_AGE
	});
	cookies.set('refresh_token', data.refresh_token, {
		httpOnly: true,
		secure,
		sameSite: 'lax',
		path: '/',
		maxAge: REFRESH_TOKEN_MAX_AGE
	});

	return { success: true };
});

export const logout = command(async () => {
	const { fetch, cookies } = getRequestEvent();

	const refreshToken = cookies.get('refresh_token');
	if (refreshToken) {
		await fetch(`${serverBackendApi}/logout`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ refresh_token: refreshToken })
		}).catch(() => {});
	}

	cookies.delete('access_token', { path: '/' });
	cookies.delete('refresh_token', { path: '/' });
	user_store.unauthenticate();
	return { success: true };
});
