import { command, getRequestEvent, query } from '$app/server';
import { castVote, getLeaderboardRows, getOrCreateBattle } from '#lib/server/battles.ts';
import { outcomes } from '#lib/types.ts';
import { error } from '@sveltejs/kit';
import * as v from 'valibot';

export const getBattle = query(() => getOrCreateBattle(getRequestEvent().locals.voterId));

export const getLeaderboard = query(getLeaderboardRows);

export const vote = command(
	v.object({ battleId: v.pipe(v.string(), v.uuid()), outcome: v.picklist(outcomes) }),
	async ({ battleId, outcome }) => {
		const { voterId, user } = getRequestEvent().locals;
		const reveal = await castVote(battleId, voterId, user?.id ?? null, outcome);
		if (!reveal) error(409, 'This battle was already decided');
		return reveal;
	}
);
