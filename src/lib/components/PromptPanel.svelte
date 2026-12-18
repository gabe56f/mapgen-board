<script lang="ts">
	import type { BattleView } from '#lib/types.ts';

	interface Props {
		prompt: BattleView['prompt'];
		audio: HTMLAudioElement | undefined;
		onplay: () => void;
	}

	let { prompt, audio = $bindable(), onplay }: Props = $props();
</script>

<section class="panel" aria-label="Prompt">
	<dl>
		<dt>Song</dt>
		<dd>
			<span>{prompt.artist} - {prompt.title}</span>
			<audio bind:this={audio} src={prompt.audioUrl} controls preload="metadata" {onplay}></audio>
		</dd>

		<dt>Tags</dt>
		<dd>
			{#each prompt.tags as tag (tag)}
				{@const avoid = tag.startsWith('-')}
				<span class={['tag', { avoid }]}>{avoid ? `not ${tag.slice(1)}` : tag}</span>
			{:else}
				<span class="muted">None</span>
			{/each}
		</dd>

		{#if prompt.mapper}
			<dt>Mapper style</dt>
			<dd>{prompt.mapper}</dd>
		{/if}
	</dl>
</section>

<style>
	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.75rem 1.25rem;
		align-items: center;
		margin: 0;
	}

	dt {
		font-weight: 600;
	}

	dd {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		margin: 0;
	}

	audio {
		height: 36px;
		max-width: 100%;
	}

	.tag {
		padding: 0.15rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--raised);
		font-size: 0.9rem;
	}

	.avoid {
		color: var(--bad);
	}

	.muted {
		color: var(--muted);
	}
</style>
