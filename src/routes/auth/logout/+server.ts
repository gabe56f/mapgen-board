import { signOut } from '#lib/server/auth.ts';
import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ cookies }) => {
	await signOut(cookies);
	redirect(303, '/');
};
