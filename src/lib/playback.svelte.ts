import type { Side } from './types.ts';

const MAX_DRIFT = 0.1;

// Outlives a battle, so the next one keeps the same loudness.
export const sound = $state({ volume: 1, muted: false });

/** Plays both maps of a battle as one. Create it while a component initialises. */
export class Playback {
	left = $state<HTMLVideoElement>();
	right = $state<HTMLVideoElement>();
	/** Only the last hovered map is heard, otherwise hitsounds overlap. */
	hovered = $state<Side>('left');
	playing = $state(false);
	time = $state(0);
	duration = $state(0);

	constructor() {
		// Metadata can arrive before hydration, when no event handler is attached yet.
		$effect(() => this.measure());
		$effect(() => {
			if (!this.playing) return;
			let frame = requestAnimationFrame(function tick(this: void) {
				update();
				frame = requestAnimationFrame(tick);
			});
			const update = () => this.#follow();
			return () => cancelAnimationFrame(frame);
		});
	}

	get #videos() {
		return [this.left, this.right].filter((video) => video !== undefined);
	}

	audible = (side: Side) => !sound.muted && this.hovered === side;

	toggle = () => {
		if (this.#videos.some((video) => !video.paused)) {
			for (const video of this.#videos) video.pause();
		} else {
			const finished = this.#videos.every((video) => video.ended);
			this.#play(finished);
		}
	};

	seek = (time: number) => {
		const { playing } = this;
		this.time = time;
		for (const video of this.#videos) video.currentTime = time;
		if (playing) this.#play();
	};

	measure = () => {
		const lengths = this.#videos.map((video) => video.duration).filter(Number.isFinite);
		this.duration = Math.max(0, ...lengths);
	};

	/** Media keys and the browser can start or stop one video alone, so the other copies it. */
	changed = (side: Side) => {
		const self = this[side];
		if (self && !self.paused) this.#play();
		else if (self && !self.ended) for (const video of this.#videos) video.pause();
		this.playing = this.#videos.some((video) => !video.paused);
	};

	#play(restart = false) {
		for (const video of this.#videos) {
			if (video.paused && (restart || !video.ended)) video.play().catch(() => {});
		}
	}

	#follow() {
		const heard = this[this.hovered];
		const other = this[this.hovered === 'left' ? 'right' : 'left'];
		this.time = Math.max(0, ...this.#videos.map((video) => video.currentTime));
		if (!heard || !other || heard.paused || other.paused) return;
		const ready = [heard, other].every((v) => !v.seeking && v.readyState >= 3);
		if (ready && Math.abs(heard.currentTime - other.currentTime) > MAX_DRIFT) {
			other.currentTime = heard.currentTime;
		}
	}
}
