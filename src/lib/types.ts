export const outcomes = ['left', 'right', 'both_bad'] as const;
export type Outcome = (typeof outcomes)[number];

export interface BattleView {
	id: string;
	prompt: {
		artist: string;
		title: string;
		tags: string[];
		mapper: string | null;
		audioUrl: string;
	};
	leftVideoUrl: string;
	rightVideoUrl: string;
}

export interface ModelInfo {
	name: string;
	url: string | null;
}

export interface Reveal {
	outcome: Outcome;
	left: ModelInfo;
	right: ModelInfo;
}

export interface LeaderboardRow extends ModelInfo {
	id: string;
	rating: number;
	battles: number;
	wins: number;
	losses: number;
	bothBad: number;
}
