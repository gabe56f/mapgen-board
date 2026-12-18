import { getUser, getVoterId } from '#lib/server/auth.ts';
import type { Handle } from '@sveltejs/kit/hooks';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.voterId = getVoterId(event.cookies);
	event.locals.user = await getUser(event.cookies);
	return resolve(event);
};
