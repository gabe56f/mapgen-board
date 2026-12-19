<script lang="ts">
	import { getLeaderboard } from '#lib/arena.remote.ts';

	const rows = $derived(await getLeaderboard());
</script>

<svelte:head>
	<title>Leaderboard</title>
</svelte:head>

<section>
	<h1>Leaderboard</h1>

	<div class="scroll">
		<table>
			<thead>
				<tr>
					<th>#</th>
					<th>Model</th>
					<th class="number">Battles</th>
					<th class="number">Won</th>
					<th class="number">Lost</th>
					<th class="number">Both bad</th>
					<th class="number">Rating</th>
				</tr>
			</thead>
			<tbody>
				{#each rows as row, i (row.id)}
					<tr>
						<td class="muted">{i + 1}</td>
						<td class="model">
							{#if row.url}
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
								<a href={row.url} target="_blank" rel="noreferrer">{row.name}</a>
							{:else}
								{row.name}
							{/if}
						</td>
						<td class="number muted">{row.battles}</td>
						<td class="number muted">{row.wins}</td>
						<td class="number muted">{row.losses}</td>
						<td class="number muted">{row.bothBad}</td>
						<td class="number rating">{row.rating}</td>
					</tr>
				{:else}
					<tr><td colspan="7">No models yet.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<style>
	section {
		width: 100%;
		max-width: 1100px;
		margin: 0 auto;
		padding: 1.5rem 0.25rem 2rem;
	}

	h1 {
		font-size: 1.75rem;
		font-weight: 700;
	}

	.scroll {
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 0 0.35rem;
	}

	th {
		color: var(--muted);
		font-size: 0.8125rem;
		white-space: nowrap;
	}

	th,
	td {
		padding: 0.6rem 1rem;
		text-align: left;
	}

	td {
		background: var(--bg-4);
		transition: background 150ms;
	}

	tr:hover td {
		background: var(--bg-3);
	}

	td:first-child {
		border-radius: 8px 0 0 8px;
	}

	td:last-child {
		border-radius: 0 8px 8px 0;
	}

	td[colspan] {
		border-radius: 8px;
	}

	.model {
		width: 100%;
		min-width: 9rem;
		font-weight: 700;
	}

	.muted {
		color: var(--muted);
	}

	th.number,
	td.number {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	.rating {
		color: var(--highlight);
		font-size: 1.125rem;
		font-weight: 700;
	}
</style>
