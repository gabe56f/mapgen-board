<script lang="ts">
	import { getBattle } from '#lib/arena.remote.ts';
	import Battle from '#lib/components/Battle.svelte';

	const battle = $derived(await getBattle());
</script>

<svelte:head>
	<title>Mapgen Arena</title>
	<meta name="description" content="Compare osu! maps made by different AI models, blind." />
</svelte:head>

<h1 class="visually-hidden">Mapgen Arena</h1>

{#if battle}
	{#key battle.id}
		<Battle {battle} onnext={() => getBattle().refresh()} />
	{/key}
{:else}
	<section class="panel">
		<h2>No battles yet</h2>
		<p>A battle needs one prompt with videos from at least two active models.</p>
		<p>Add some with <code>npm run import</code>, or try <code>npm run demo</code>.</p>
	</section>
{/if}

<style>
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	h2 {
		margin-top: 0;
	}
</style>
