<script lang="ts">
	import { getLeaderboard } from '#lib/arena.remote.ts';

	const rows = $derived(await getLeaderboard());
</script>

<svelte:head>
	<title>Leaderboard</title>
</svelte:head>

<section class="panel">
	<h1>Leaderboard</h1>

	<div class="scroll">
		<table>
			<thead>
				<tr>
					<th>#</th>
					<th>Model</th>
					<th class="number">Rating</th>
				</tr>
			</thead>
			<tbody>
				{#each rows as row, i (row.id)}
					<tr>
						<td>{i + 1}</td>
						<td>
							{#if row.url}
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
								<a href={row.url} target="_blank" rel="noreferrer">{row.name}</a>
							{:else}
								{row.name}
							{/if}
						</td>
						<td class="number">{row.rating}</td>
					</tr>
				{:else}
					<tr><td colspan="6">No models yet.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
</section>

<style>
	h1 {
		margin: 0;
	}

	.scroll {
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		padding: 0.6rem 0.75rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}

	.number {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
</style>
