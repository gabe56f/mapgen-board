export const outcomes = ['left', 'right', 'both_bad'] as const;
export type Outcome = (typeof outcomes)[number];
export type Side = 'left' | 'right';

export interface Difficulty {
	ar: number | null;
	cs: number | null;
	od: number | null;
	hp: number | null;
}

export interface TagInfo {
	name: string;
	description: string | null;
}

export interface RequestedTag extends TagInfo {
	avoid: boolean;
}

export interface PromptView {
	artist: string;
	title: string;
	stars: number | null;
	difficulty: Difficulty;
	mapper: string | null;
	tags: RequestedTag[];
}

export interface MapView {
	videoUrl: string;
	stars: number | null;
	difficulty: Difficulty;
	tags: TagInfo[];
}

export interface BattleView {
	id: string;
	prompt: PromptView;
	left: MapView;
	right: MapView;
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
