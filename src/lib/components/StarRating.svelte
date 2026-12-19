<script lang="ts">
	import { starColour, starTextColour } from '#lib/stars.ts';

	let { stars }: { stars: number | null } = $props();
</script>

{#if stars === null}
	<span class="stars unknown" role="img" aria-label="Star rating not measured">★ –</span>
{:else}
	<span
		class="stars"
		style:background={starColour(stars)}
		style:color={starTextColour(stars)}
		aria-label="{stars.toFixed(2)} stars"
		role="img"
	>
		★ {stars.toFixed(2)}
	</span>
{/if}

<style>
	.stars {
		display: inline-block;
		padding: 0.1rem 0.75rem;
		border-radius: 999px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.unknown {
		background: var(--bg-3);
		color: var(--muted);
	}
</style>
