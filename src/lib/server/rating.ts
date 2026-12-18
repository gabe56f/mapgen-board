export interface PairResult {
	winner: string;
	loser: string;
	count: number;
}

const BASE = 1000;
const ITERATIONS = 200;

// Bradley-Terry ratings
export function rate(ids: string[], results: PairResult[]): Map<string, number> {
	const strength = new Map(ids.map((id) => [id, 1]));
	const wins = new Map(ids.map((id) => [id, 1]));

	for (const { winner, count } of results) wins.set(winner, wins.get(winner)! + count);

	for (let i = 0; i < ITERATIONS; i++) {
		const denominator = new Map(ids.map((id) => [id, 2 / (strength.get(id)! + 1)]));
		for (const { winner, loser, count } of results) {
			const share = count / (strength.get(winner)! + strength.get(loser)!);
			denominator.set(winner, denominator.get(winner)! + share);
			denominator.set(loser, denominator.get(loser)! + share);
		}
		for (const id of ids) strength.set(id, wins.get(id)! / denominator.get(id)!);
	}

	return new Map(ids.map((id) => [id, BASE + 400 * Math.log10(strength.get(id)!)]));
}
