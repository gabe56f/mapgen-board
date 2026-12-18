<script lang="ts">
	import { vote } from '#lib/arena.remote.ts';
	import type { BattleView, Outcome, Reveal } from '#lib/types.ts';
	import PromptPanel from './PromptPanel.svelte';
	import VideoCard from './VideoCard.svelte';

	interface Props {
		battle: BattleView;
		onnext: () => Promise<void>;
	}

	let { battle, onnext }: Props = $props();

	let audio = $state<HTMLAudioElement>();
	let left = $state<HTMLVideoElement>();
	let right = $state<HTMLVideoElement>();

	let sync = $state(true);
	let busy = $state(false);
	let reveal = $state<Reveal>();
	let failed = $state(false);

	const keys: Record<string, Outcome> = {
		ArrowLeft: 'left',
		ArrowRight: 'right',
		ArrowDown: 'both_bad'
	};

	async function submit(outcome: Outcome) {
		if (busy || reveal) return;
		busy = true;
		failed = false;
		try {
			reveal = await vote({ battleId: battle.id, outcome });
		} catch {
			failed = true;
		} finally {
			busy = false;
		}
	}

	async function next() {
		busy = true;
		failed = false;
		try {
			await onnext();
		} catch {
			failed = true;
		} finally {
			busy = false;
		}
	}

	function onkeydown(event: KeyboardEvent) {
		const outcome = keys[event.key];
		if (!outcome || reveal || event.repeat) return;
		if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
		if (event.target === audio || document.fullscreenElement) return;
		event.preventDefault();
		event.stopPropagation();
		void submit(outcome);
	}

	function played(self?: HTMLVideoElement, other?: HTMLVideoElement) {
		audio?.pause();
		if (!self || !other) return;
		if (!sync) {
			other.pause();
		} else if (other.paused && !other.ended) {
		// todo: instead of playing the one that was started we should instead play the audio of the one that was most recenetly
		// hovered over so that hitsounds are valid
			self.muted = false;
			other.muted = true;
			other.currentTime = self.currentTime;
			other.play().catch(() => {});
		}
	}

	function paused(self?: HTMLVideoElement, other?: HTMLVideoElement) {
		if (sync && self && !self.ended && other && !other.paused) other.pause();
	}

	function seeking(self?: HTMLVideoElement, other?: HTMLVideoElement) {
		if (!sync || !self || !other) return;
		if (Math.abs(self.currentTime - other.currentTime) > 0.15) {
			other.currentTime = self.currentTime;
		}
	}

	function songPlayed() {
		left?.pause();
		right?.pause();
	}

	function toggleSync() {
		sync = !sync;
		songPlayed();
		for (const video of [left, right]) if (video) video.muted = false;
	}
</script>

<svelte:window onkeydowncapture={onkeydown} />

<div class="battle">
	<PromptPanel prompt={battle.prompt} bind:audio onplay={songPlayed} />

	<div class="videos">
		<VideoCard
			side="left"
			src={battle.leftVideoUrl}
			bind:video={left}
			model={reveal?.left}
			won={reveal?.outcome === 'left'}
			disabled={busy}
			onvote={() => submit('left')}
			onplay={() => played(left, right)}
			onpause={() => paused(left, right)}
			onseeking={() => seeking(left, right)}
		/>
		<VideoCard
			side="right"
			src={battle.rightVideoUrl}
			bind:video={right}
			model={reveal?.right}
			won={reveal?.outcome === 'right'}
			disabled={busy}
			onvote={() => submit('right')}
			onplay={() => played(right, left)}
			onpause={() => paused(right, left)}
			onseeking={() => seeking(right, left)}
		/>
	</div>

	<div class="panel actions">
		<button class={['button', { active: sync }]} aria-pressed={sync} onclick={toggleSync}>
			Sync playback
		</button>
		{#if reveal}
			<button
				class="button active"
				disabled={busy}
				onclick={next}
				{@attach (el: HTMLButtonElement) => el.focus()}
			>
				Next battle
			</button>
		{:else}
			<button class="button" disabled={busy} onclick={() => submit('both_bad')}>
				<kbd>↓</kbd> Both are bad
			</button>
		{/if}
		<p role="status">
			{#if failed}
				That didn't work. Try again, or reload the page.
			{:else if reveal?.outcome === 'both_bad'}
				You rejected both maps.
			{/if}
		</p>
	</div>
</div>

<style>
	.battle,
	.videos {
		display: grid;
		gap: 0.75rem;
	}

	.videos {
		grid-template-columns: 1fr 1fr;
	}

	.actions {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 0.75rem;
	}

	.actions > :first-child {
		justify-self: start;
	}

	p {
		margin: 0;
		text-align: right;
	}

	@media (max-width: 700px) {
		.videos {
			grid-template-columns: 1fr;
		}

		.actions {
			grid-template-columns: auto auto;
			justify-content: space-between;
		}

		p {
			grid-column: 1 / -1;
			text-align: left;
		}
	}
</style>
