<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const links = [
		{ href: resolve('/'), label: 'Arena' },
		{ href: resolve('/leaderboard'), label: 'Leaderboard' }
	];
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="shell">
	<header class="panel">
		<nav aria-label="Main">
			{#each links as { href, label } (href)}
				{@const current = page.url.pathname === href}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above -->
				<a
					class={['button', { active: current }]}
					{href}
					aria-current={current ? 'page' : undefined}
				>
					{label}
				</a>
			{/each}
		</nav>

		{#if data.user}
			<form method="POST" action={resolve('/auth/logout')}>
				<img src={data.user.avatarUrl} alt="" width="32" height="32" />
				<span>{data.user.username}</span>
				<button class="button">Sign out</button>
			</form>
		{:else if data.canSignIn}
			<a class="button" href={resolve('/auth/osu')} data-sveltekit-reload>Sign in with osu!</a>
		{/if}
	</header>

	<main>{@render children()}</main>
</div>

<style>
	.shell {
		display: grid;
		gap: 0.75rem;
		max-width: 1700px;
		margin: 0 auto;
		padding: 0.75rem;
	}

	header,
	nav,
	form {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	header {
		justify-content: space-between;
		padding-block: 0.9rem;
	}

	img {
		border-radius: 50%;
	}
</style>
