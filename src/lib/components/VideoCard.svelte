<script lang="ts">
	import type { ModelInfo } from '#lib/types.ts';

	interface Props {
		side: 'left' | 'right';
		src: string;
		video: HTMLVideoElement | undefined;
		model: ModelInfo | undefined;
		won: boolean;
		disabled: boolean;
		onvote: () => void;
		onplay: () => void;
		onpause: () => void;
		onseeking: () => void;
	}

	let { side, src, video = $bindable(), model, won, disabled, onvote, ...events }: Props = $props();
</script>

<section class={['panel', { won }]} aria-label="{side} video">
	<video bind:this={video} {src} controls playsinline preload="auto" {...events}></video>

	<footer>
		{#if model}
			<strong>
				{#if model.url}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
					<a href={model.url} target="_blank" rel="noreferrer">{model.name}</a>
				{:else}
					{model.name}
				{/if}
			</strong>
			{#if won}<span class="badge">Your pick</span>{/if}
		{:else}
			<button class="button" {disabled} onclick={onvote}>
				<kbd>{side === 'left' ? '←' : '→'}</kbd> Prefer this map
			</button>
		{/if}
	</footer>
</section>

<style>
	section {
		min-width: 0;
		border: 2px solid transparent;
	}

	.won {
		border-color: var(--good);
	}

	video {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: 8px;
		background: #000;
	}

	footer {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		min-height: 2.75rem;
		margin-top: 1rem;
	}

	.badge {
		color: var(--good);
	}
</style>
