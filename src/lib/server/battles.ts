import type { BattleView, LeaderboardRow, MapView, Outcome, Reveal } from '#lib/types.ts';
import { and, count, desc, eq, isNotNull, isNull, lt, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { db } from './db.ts';
import { rate, type PairResult } from './rating.ts';
import { battles, generations, models, prompts } from './schema.ts';
import { describeRequestedTags, describeTags } from './tags.ts';

const left = alias(generations, 'left_generation');
const right = alias(generations, 'right_generation');
const leftModel = alias(models, 'left_model');
const rightModel = alias(models, 'right_model');

export async function getOrCreateBattle(voterId: string): Promise<BattleView | null> {
	const open = await findOpenBattle(voterId);
	if (open) return open;

	const pair = await pickPair(voterId);
	if (!pair) return null;

	const [leftId, rightId] = Math.random() < 0.5 ? [pair.a, pair.b] : [pair.b, pair.a];
	await db.insert(battles).values({ voterId, leftId, rightId });
	return findOpenBattle(voterId);
}

async function findOpenBattle(voterId: string): Promise<BattleView | null> {
	const [row] = await db
		.select({ id: battles.id, left, right, prompt: prompts })
		.from(battles)
		.innerJoin(left, eq(left.id, battles.leftId))
		.innerJoin(right, eq(right.id, battles.rightId))
		.innerJoin(prompts, eq(prompts.id, left.promptId))
		.where(and(eq(battles.voterId, voterId), isNull(battles.outcome)))
		.orderBy(desc(battles.createdAt))
		.limit(1);
	if (!row) return null;

	const { artist, title, stars, ar, cs, od, hp, mapper, tags } = row.prompt;
	return {
		id: row.id,
		prompt: {
			artist,
			title,
			stars,
			difficulty: { ar, cs, od, hp },
			mapper,
			tags: describeRequestedTags(tags)
		},
		left: toMapView(row.left),
		right: toMapView(row.right)
	};
}

function toMapView(generation: typeof generations.$inferSelect): MapView {
	const { id, stars, ar, cs, od, hp, tags } = generation;
	return {
		videoUrl: `/media/video/${id}`,
		stars,
		difficulty: { ar, cs, od, hp },
		tags: describeTags(tags)
	};
}

async function pickPair(voterId: string) {
	const seen = sql`(
		select count(*) from ${battles}
		where ${battles.voterId} = ${voterId}
		and ((${battles.leftId} = ${left.id} and ${battles.rightId} = ${right.id})
			or (${battles.leftId} = ${right.id} and ${battles.rightId} = ${left.id}))
	)`;
	const [pair] = await db
		.select({ a: left.id, b: right.id })
		.from(left)
		.innerJoin(right, and(eq(right.promptId, left.promptId), lt(left.modelId, right.modelId)))
		.innerJoin(leftModel, and(eq(leftModel.id, left.modelId), eq(leftModel.active, true)))
		.innerJoin(rightModel, and(eq(rightModel.id, right.modelId), eq(rightModel.active, true)))
		.orderBy(seen, sql`random()`)
		.limit(1);
	return pair;
}

export async function castVote(
	battleId: string,
	voterId: string,
	userId: number | null,
	outcome: Outcome
): Promise<Reveal | null> {
	const [voted] = await db
		.update(battles)
		.set({ outcome, userId, votedAt: new Date() })
		.where(and(eq(battles.id, battleId), eq(battles.voterId, voterId), isNull(battles.outcome)))
		.returning({ id: battles.id });
	if (!voted) return null;

	const [names] = await db
		.select({
			left: { name: leftModel.name, url: leftModel.url },
			right: { name: rightModel.name, url: rightModel.url }
		})
		.from(battles)
		.innerJoin(left, eq(left.id, battles.leftId))
		.innerJoin(right, eq(right.id, battles.rightId))
		.innerJoin(leftModel, eq(leftModel.id, left.modelId))
		.innerJoin(rightModel, eq(rightModel.id, right.modelId))
		.where(eq(battles.id, battleId));
	return { outcome, ...names };
}

export async function getLeaderboardRows(): Promise<LeaderboardRow[]> {
	const [tallies, allModels] = await Promise.all([
		db
			.select({
				left: left.modelId,
				right: right.modelId,
				outcome: battles.outcome,
				count: count()
			})
			.from(battles)
			.innerJoin(left, eq(left.id, battles.leftId))
			.innerJoin(right, eq(right.id, battles.rightId))
			.where(isNotNull(battles.outcome))
			.groupBy(left.modelId, right.modelId, battles.outcome),
		db.select({ id: models.id, name: models.name, url: models.url }).from(models)
	]);

	const stats = new Map(allModels.map((m) => [m.id, { wins: 0, losses: 0, bothBad: 0 }]));
	const results: PairResult[] = [];
	for (const tally of tallies) {
		const leftStats = stats.get(tally.left);
		const rightStats = stats.get(tally.right);
		if (!leftStats || !rightStats) continue;
		if (tally.outcome === 'both_bad') {
			leftStats.bothBad += tally.count;
			rightStats.bothBad += tally.count;
			continue;
		}
		const leftWon = tally.outcome === 'left';
		(leftWon ? leftStats : rightStats).wins += tally.count;
		(leftWon ? rightStats : leftStats).losses += tally.count;
		results.push({
			winner: leftWon ? tally.left : tally.right,
			loser: leftWon ? tally.right : tally.left,
			count: tally.count
		});
	}

	const ratings = rate([...stats.keys()], results);
	return allModels
		.map((model) => {
			const s = stats.get(model.id)!;
			return {
				...model,
				...s,
				battles: s.wins + s.losses + s.bothBad,
				rating: Math.round(ratings.get(model.id)!)
			};
		})
		.sort((a, b) => b.rating - a.rating);
}
