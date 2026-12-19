<script lang="ts">
	import { sound, type Playback } from '#lib/playback.svelte.ts';
	import type { Side } from '#lib/types.ts';
	import Icon from './Icon.svelte';

	let { src, side, playback }: { src: string; side: Side; playback: Playback } = $props();

	const IDLE_MS = 1200;

	let frame: HTMLDivElement;
	let over = $state(false);
	let awake = $state(false);
	let buffering = $state(false);
	let failed = $state(false);
	let canFullscreen = $state(false);
	let timer: ReturnType<typeof setTimeout>;

	const visible = $derived(awake || (over && !playback.playing));
	const untouched = $derived(!playback.playing && playback.time === 0);

	$effect(() => {
		canFullscreen = document.fullscreenEnabled;
		failed = Boolean(playback[side]?.error);
		return () => clearTimeout(timer);
	});

	function wake() {
		over = true;
		awake = true;
		clearTimeout(timer);
		timer = setTimeout(() => (awake = false), IDLE_MS);
	}

	function leave(event: PointerEvent) {
		// A finger "leaves" as soon as it lifts, so touch waits for the timer instead.
		if (event.pointerType !== 'mouse') return;
		over = false;
		awake = false;
		clearTimeout(timer);
	}

	function toggleFullscreen() {
		void (document.fullscreenElement ? document.exitFullscreen() : frame.requestFullscreen());
	}

	function clock(seconds: number) {
		const whole = Math.floor(seconds);
		return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
	}

	// Gives the arrow keys back to voting after a drag.
	const release = (event: PointerEvent & { currentTarget: HTMLInputElement }) =>
		event.currentTarget.blur();
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	bind:this={frame}
	class={['player', { visible }]}
	onpointerenter={wake}
	onpointermove={wake}
	onpointerdown={wake}
	onpointerleave={leave}
>
	<!-- The play button below does the same for keyboards. -->
	<video
		bind:this={playback[side]}
		bind:volume={sound.volume}
		{src}
		muted={!playback.audible(side)}
		playsinline
		preload="auto"
		onclick={playback.toggle}
		onloadedmetadata={playback.measure}
		onplay={() => playback.changed(side)}
		onpause={() => playback.changed(side)}
		onwaiting={() => (buffering = true)}
		onplaying={() => (buffering = false)}
		oncanplay={() => (buffering = false)}
		onerror={() => (failed = true)}
	></video>

	{#if failed}
		<p class="centre">This video couldn't be loaded.</p>
	{:else if buffering}
		<span class="centre ring" role="status" aria-label="Loading"></span>
	{:else if untouched}
		<span class="centre start"><Icon name="play" /></span>
	{/if}

	<div class="controls">
		<button
			type="button"
			aria-label={playback.playing ? 'Pause' : 'Play'}
			onclick={playback.toggle}
		>
			<Icon name={playback.playing ? 'pause' : 'play'} />
		</button>
		<input
			type="range"
			aria-label="Position"
			aria-valuetext={clock(playback.time)}
			min="0"
			max={playback.duration}
			step="any"
			value={playback.time}
			style:--fill="{playback.duration ? (playback.time / playback.duration) * 100 : 0}%"
			oninput={(e) => playback.seek(e.currentTarget.valueAsNumber)}
			onpointerup={release}
		/>
		<span class="time">{clock(playback.time)} / {clock(playback.duration)}</span>
		<button
			type="button"
			aria-label={sound.muted ? 'Unmute' : 'Mute'}
			onclick={() => (sound.muted = !sound.muted)}
		>
			<Icon name={sound.muted ? 'muted' : 'speaker'} />
		</button>
		<input
			class="volume"
			type="range"
			aria-label="Volume"
			min="0"
			max="1"
			step="0.01"
			value={sound.muted ? 0 : sound.volume}
			style:--fill="{sound.muted ? 0 : sound.volume * 100}%"
			oninput={(e) => {
				sound.volume = e.currentTarget.valueAsNumber;
				sound.muted = false;
			}}
			onpointerup={release}
		/>
		{#if canFullscreen}
			<button type="button" aria-label="Full screen" onclick={toggleFullscreen}>
				<Icon name="fullscreen" />
			</button>
		{/if}
	</div>
</div>

<style>
	.player {
		position: relative;
		display: grid;
		background: #000;
		cursor: none;
	}

	.player.visible,
	.player:has(.start) {
		cursor: auto;
	}

	video {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
	}

	.player:fullscreen video {
		height: 100dvh;
	}

	.centre {
		position: absolute;
		inset: 0;
		margin: auto;
		width: max-content;
		height: max-content;
		pointer-events: none;
	}

	.start {
		padding: 1.1rem;
		border-radius: 50%;
		background: var(--button);
		box-shadow: 0 2px 16px rgb(0 0 0 / 0.5);
	}

	.ring {
		width: 3rem;
		height: 3rem;
		border: 4px solid rgb(255 255 255 / 0.25);
		border-top-color: #fff;
		border-radius: 50%;
		animation: spin 800ms linear infinite;
	}

	@keyframes spin {
		to {
			rotate: 1turn;
		}
	}

	.controls {
		position: absolute;
		inset: auto 0 0;
		display: flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0 0.5rem;
		background: rgb(0 0 0 / 0.7);
		opacity: 0;
		pointer-events: none;
	}

	.visible .controls,
	.controls:has(:focus-visible) {
		opacity: 1;
		pointer-events: auto;
	}

	.controls button {
		display: grid;
		place-items: center;
		flex: none;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		background: none;
	}

	.controls button:hover {
		color: var(--highlight);
	}

	.controls :focus-visible {
		outline-offset: -3px;
	}

	.time {
		margin-left: 0.5rem;
		font-size: 0.875rem;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	input {
		flex: 1;
		min-width: 0;
		height: 44px;
		margin: 0;
		appearance: none;
		background: linear-gradient(
				to right,
				var(--highlight) var(--fill),
				rgb(255 255 255 / 0.25) var(--fill)
			)
			center / 100% 6px no-repeat;
		cursor: pointer;
	}

	.volume {
		flex: 0 0 5rem;
	}

	input::-webkit-slider-thumb {
		appearance: none;
		width: 8px;
		height: 20px;
		border-radius: 4px;
		background: #fff;
	}

	input::-moz-range-thumb {
		width: 8px;
		height: 20px;
		border: 0;
		border-radius: 4px;
		background: #fff;
	}

	@media (max-width: 480px) {
		.volume {
			display: none;
		}
	}
</style>
