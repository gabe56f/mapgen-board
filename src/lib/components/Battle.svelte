<script lang="ts">
	import { vote } from '#lib/arena.remote.ts';
	import { Playback } from '#lib/playback.svelte.ts';
	import type { BattleView, Outcome, Reveal } from '#lib/types.ts';
	import PromptPanel from './PromptPanel.svelte';
	import VideoCard from './VideoCard.svelte';

	interface Props {
		battle: BattleView;
		onnext: () => Promise<void>;
	}

	let { battle, onnext }: Props = $props();

	const sides = {
		left: { side: 'left', name: 'Map A', hue: 200 },
		right: { side: 'right', name: 'Map B', hue: 333 }
	} as const;
	const playback = new Playback();
	const NEXT_MS = 6000;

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

	$effect(() => {
		if (!reveal) return;
		const timer = setTimeout(() => void next(), NEXT_MS);
		return () => clearTimeout(timer);
	});

	async function next() {
		if (busy) return;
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
		if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
		const target = event.target instanceof Element ? event.target : null;
		if (event.key === ' ' && !target?.closest('button, a, input')) {
			event.preventDefault();
			playback.toggle();
			return;
		}
		const outcome = keys[event.key];
		if (!outcome || reveal || document.fullscreenElement || target?.closest('input')) return;
		event.preventDefault();
		void submit(outcome);
	}
</script>

<svelte:window {onkeydown} />

<div class="battle">
	<PromptPanel prompt={battle.prompt} />

	<div class="videos">
		<VideoCard
			{...sides.left}
			map={battle.left}
			prompt={battle.prompt}
			{playback}
			model={reveal?.left}
			won={reveal?.outcome === 'left'}
		/>
		<VideoCard
			{...sides.right}
			map={battle.right}
			prompt={battle.prompt}
			{playback}
			model={reveal?.right}
			won={reveal?.outcome === 'right'}
		/>
	</div>
</div>

<div class="actions">
	<div class="votes">
		{#if reveal}
			<button
				class="button next"
				style:--wait="{NEXT_MS}ms"
				disabled={busy}
				onclick={next}
				{@attach (el: HTMLButtonElement) => el.focus()}
			>
				Next battle
			</button>
		{:else}
			{@render choice('left', '←', sides.left.name, 'is better', sides.left.hue)}
			{@render choice('both_bad', '↓', 'Both', 'are bad')}
			{@render choice('right', '→', sides.right.name, 'is better', sides.right.hue)}
		{/if}
	</div>

	<p role="status">
		{#if failed}
			That didn't work. Try again, or reload the page.
		{/if}
	</p>
</div>

{#snippet choice(outcome: Outcome, key: string, subject: string, verdict: string, hue?: number)}
	<button
		class={['button', 'tint', { quiet: hue === undefined }]}
		style:--hue={hue}
		aria-label="{subject} {verdict}"
		disabled={busy}
		onclick={() => submit(outcome)}
	>
		<kbd aria-hidden="true">{key}</kbd>
		<span>{subject} <span class={{ wide: hue !== undefined }}>{verdict}</span></span>
	</button>
{/snippet}

<style>
	.battle,
	.videos {
		display: grid;
		gap: 0.75rem;
	}

	.videos {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.actions {
		position: sticky;
		bottom: 0;
		z-index: 1;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 0.75rem;
		margin: 0.75rem calc(50% - 50vw) 0;
		padding: 0.6rem 1.5rem;
		background: var(--bg-5);
		box-shadow: 0 -4px 16px rgb(0 0 0 / 0.3);
	}

	.votes {
		grid-column: 2;
		display: flex;
		gap: 0.6rem;
	}

	.next {
		min-width: 14rem;
	}

	/* Fills up until the next battle starts by itself. */
	.next::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: 8px;
		background: hsl(var(--hue) 60% 55%);
		transform: skewX(var(--shear));
		animation: fill var(--wait) linear both;
	}

	@keyframes fill {
		from {
			clip-path: inset(0 100% 0 0);
		}

		to {
			clip-path: inset(0);
		}
	}

	p {
		text-align: right;
	}

	@media (max-width: 900px) {
		.videos {
			grid-template-columns: minmax(0, 1fr);
		}

		.actions {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.4rem;
			padding-inline: 1rem;
		}

		.votes > :global(.button) {
			flex: 1;
			padding-inline: 0.5rem;
			line-height: 1.15;
		}

		.votes kbd,
		.wide {
			display: none;
		}

		.next {
			min-width: 0;
		}

		.votes {
			grid-column: 1;
		}

		p {
			text-align: center;
		}
	}
</style>
