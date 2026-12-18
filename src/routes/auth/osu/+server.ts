import { osuAuthorizeUrl, osuClient } from '#lib/server/auth.ts';
import { error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = ({ cookies, url }) => {
	if (!osuClient) error(404, 'Sign-in is not configured');
	const state = crypto.randomUUID();
	cookies.set('osu_state', state, { path: '/auth/osu', maxAge: 600 });
	redirect(302, osuAuthorizeUrl(osuClient.id, `${url.origin}/auth/osu/callback`, state));
};
