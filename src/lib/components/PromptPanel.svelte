<script lang="ts">
	import type { PromptView } from '#lib/types.ts';
	import DifficultyStats from './DifficultyStats.svelte';
	import StarRating from './StarRating.svelte';
	import Tag from './Tag.svelte';

	let { prompt }: { prompt: PromptView } = $props();

	const hasDifficulty = $derived(Object.values(prompt.difficulty).some((v) => v !== null));
	const songOnly = $derived(
		prompt.stars === null && !hasDifficulty && !prompt.mapper && !prompt.tags.length
	);
</script>

<section class="panel" aria-label="Prompt">
	<div class="song">
		<h2>{prompt.title}</h2>
		<p>{prompt.artist}</p>
	</div>

	{#if !songOnly}
		<div class="requests">
			{#if prompt.stars !== null}
				<div>
					<span class="label">Star rating</span>
					<StarRating stars={prompt.stars} />
				</div>
			{/if}
			{#if hasDifficulty}
				<div>
					<span class="label">Difficulty</span>
					<DifficultyStats difficulty={prompt.difficulty} hideMissing />
				</div>
			{/if}
			{#if prompt.mapper}
				<div>
					<span class="label">Mapper style</span>
					<span>{prompt.mapper}</span>
				</div>
			{/if}
			{#if prompt.tags.length}
				<div>
					<span class="label">Tags</span>
					<div class="tags">
						{#each prompt.tags as tag (`${tag.avoid}${tag.name}`)}
							<Tag
								{tag}
								tone={tag.avoid ? 'avoid' : undefined}
								prefix={tag.avoid ? 'not' : undefined}
							/>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	{/if}
</section>

<style>
	section {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem 3rem;
		background:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='200' fill='%23fff'%3E%3Cpath opacity='.035' d='M60 20l90 156H-30zM300-40l75 130H225z'/%3E%3Cpath opacity='.05' d='M200 90l55 95H145zM420 60l70 121H350z'/%3E%3Cpath opacity='.025' d='M330 100l50 87H280zM130-30l45 78H85z'/%3E%3C/svg%3E"),
			linear-gradient(100deg, hsl(var(--hue) 40% 32%), var(--bg-4) 75%);
	}

	.song {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	h2 {
		font-size: 1.75rem;
		font-weight: 700;
		line-height: 1.15;
	}

	.requests {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 2rem;
		min-width: 0;
	}

	.requests > div {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: 0.35rem;
		min-width: 0;
	}

	.label {
		color: var(--content);
		opacity: 0.8;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
</style>
