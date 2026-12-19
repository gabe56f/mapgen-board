<script lang="ts">
	import type { Difficulty } from '#lib/types.ts';

	interface Props {
		difficulty: Difficulty;
		hideMissing?: boolean;
	}

	let { difficulty, hideMissing = false }: Props = $props();

	const attributes = [
		{ key: 'ar', short: 'AR', name: 'Approach rate' },
		{ key: 'cs', short: 'CS', name: 'Circle size' },
		{ key: 'od', short: 'OD', name: 'Overall difficulty' },
		{ key: 'hp', short: 'HP', name: 'HP drain' }
	] as const;

	const shown = $derived(attributes.filter(({ key }) => !hideMissing || difficulty[key] !== null));
	const format = (value: number) => String(Number(value.toFixed(1)));
</script>

<dl style:--columns={shown.length}>
	{#each shown as { key, short, name } (key)}
		{@const value = difficulty[key]}
		<div>
			<dt><abbr title={name}>{short}</abbr></dt>
			<dd>{value === null ? '–' : format(value)}</dd>
			<span class="bar" aria-hidden="true"><span style:width="{(value ?? 0) * 10}%"></span></span>
		</div>
	{/each}
</dl>

<style>
	dl {
		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(3.5rem, 6rem));
		gap: 0.5rem 1rem;
	}

	div {
		display: grid;
		grid-template-columns: auto 1fr;
		align-content: start;
		align-items: baseline;
		gap: 0.2rem 0.5rem;
	}

	dt {
		color: var(--muted);
		font-size: 0.875rem;
	}

	abbr {
		text-decoration: none;
	}

	dd {
		text-align: right;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.bar {
		grid-column: 1 / -1;
		height: 5px;
		border-radius: 3px;
		background: var(--dark);
		overflow: hidden;
	}

	.bar > span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: var(--highlight);
	}
</style>
