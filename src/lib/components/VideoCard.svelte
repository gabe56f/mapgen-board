<script lang="ts">
	import type { Playback } from '#lib/playback.svelte.ts';
	import type { MapView, ModelInfo, PromptView, Side } from '#lib/types.ts';
	import DifficultyStats from './DifficultyStats.svelte';
	import Icon from './Icon.svelte';
	import Player from './Player.svelte';
	import StarRating from './StarRating.svelte';
	import Tag from './Tag.svelte';

	interface Props {
		side: Side;
		name: string;
		hue: number;
		map: MapView;
		prompt: PromptView;
		playback: Playback;
		model: ModelInfo | undefined;
		won: boolean;
	}

	let { side, name, hue, map, prompt, playback, model, won }: Props = $props();

	const hover = () => (playback.hovered = side);

	function tagTone(tagName: string) {
		const request = prompt.tags.find((t) => t.name === tagName);
		if (!request) return {};
		return request.avoid
			? ({ tone: 'avoid', note: 'Asked to avoid' } as const)
			: ({ tone: 'match', note: 'Requested' } as const);
	}
</script>

<section
	class={['tint', { won }]}
	style:--hue={hue}
	aria-label={name}
	onpointerenter={hover}
	onfocusin={hover}
>
	<header>
		<h2>{name}</h2>
		{#if playback.audible(side)}<Icon name="speaker" label="Audible" />{/if}
		{#if model}
			<strong>
				{#if model.url}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
					<a href={model.url} target="_blank" rel="noreferrer">{model.name}</a>
				{:else}
					{model.name}
				{/if}
			</strong>
		{/if}
		{#if won}<span class="pick">Your pick</span>{/if}
	</header>

	<Player src={map.videoUrl} {side} {playback} />

	<div class="metrics">
		<div class="rating"><StarRating stars={map.stars} /></div>
		<DifficultyStats difficulty={map.difficulty} />
		<div class="tags" role="group" aria-label="Inferred tags">
			{#each map.tags as tag (tag.name)}
				<Tag {tag} {...tagTone(tag.name)} />
			{:else}
				<span class="label">No tags inferred</span>
			{/each}
		</div>
	</div>
</section>

<style>
	section {
		min-width: 0;
		border-radius: var(--radius);
		background: var(--bg-4);
		overflow: hidden;
		transition: box-shadow 200ms;
	}

	.won {
		box-shadow:
			0 0 0 3px var(--highlight),
			0 0 30px hsl(var(--hue) 100% 60% / 0.4);
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.9rem;
		min-height: 2.75rem;
		padding: 0.4rem 1.25rem;
		background: hsl(var(--hue) 35% 27%);
	}

	h2 {
		font-size: 1.125rem;
		font-weight: 700;
	}

	.pick {
		padding: 0 0.7rem;
		border-radius: 999px;
		background: var(--highlight);
		color: var(--dark);
		font-size: 0.875rem;
		font-weight: 700;
	}

	.metrics {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: start;
		gap: 1rem 2rem;
		padding: 1rem 1.25rem 1.25rem;
	}

	.rating {
		font-size: 1.25rem;
	}

	.tags {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	@media (max-width: 480px) {
		.metrics {
			grid-template-columns: 1fr;
		}
	}
</style>
