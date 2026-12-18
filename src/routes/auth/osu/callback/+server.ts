import { fetchOsuUser, osuClient, signIn } from '#lib/server/auth.ts';
import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ cookies, url }) => {
	if (!osuClient) error(404, 'Sign-in is not configured');
	const expected = cookies.get('osu_state');
	cookies.delete('osu_state', { path: '/auth/osu' });

	// osu! sends ?error=access_denied when the user cancels.
	if (url.searchParams.has('error')) redirect(302, '/');

	const code = url.searchParams.get('code');
	if (!code || !expected || url.searchParams.get('state') !== expected) {
		error(400, 'Invalid sign-in response');
	}
	await signIn(cookies, await fetchOsuUser(osuClient, code, `${url.origin}/auth/osu/callback`));
	redirect(302, '/');
};
