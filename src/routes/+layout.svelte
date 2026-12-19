<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	// Like osu! overlays, each page has its own hue.
	const links = [
		{ href: resolve('/'), label: 'Arena', hue: 255 },
		{ href: resolve('/leaderboard'), label: 'Leaderboard', hue: 125 }
	];
	const hue = $derived(links.find(({ href }) => href === page.url.pathname)?.hue ?? 255);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="shell tint" style:--hue={hue}>
	<header>
		<nav aria-label="Main">
			{#each links as { href, label } (href)}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above -->
				<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{label}</a>
			{/each}
		</nav>

		{#if data.user}
			<form method="POST" action={resolve('/auth/logout')}>
				<img src={data.user.avatarUrl} alt="" width="32" height="32" />
				<span>{data.user.username}</span>
				<button>Sign out</button>
			</form>
		{:else if data.canSignIn}
			<a href={resolve('/auth/osu')} data-sveltekit-reload>Sign in with osu!</a>
		{/if}
	</header>

	<main>{@render children()}</main>
</div>

<style>
	.shell {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		background: var(--bg-6);
		color: var(--content);
		overflow-x: clip;
	}

	header,
	nav,
	form {
		display: flex;
		align-items: stretch;
	}

	header {
		flex-wrap: wrap;
		justify-content: space-between;
		min-height: 48px;
		padding-inline: 0.5rem;
		background: var(--dark);
	}

	header a,
	form button {
		display: flex;
		align-items: center;
		min-height: 48px;
		padding-inline: 1.1rem;
		border: 0;
		background: none;
		color: var(--content);
		text-decoration: none;
		transition: background 150ms;
	}

	header a:hover,
	form button:hover {
		background: var(--bg-4);
	}

	header :focus-visible {
		outline-offset: -3px;
	}

	nav a[aria-current] {
		box-shadow: inset 0 -4px var(--highlight);
		font-weight: 700;
	}

	form {
		align-items: center;
		gap: 0.6rem;
	}

	img {
		border-radius: 8px;
	}

	main {
		flex: 1;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: 1700px;
		margin: 0 auto;
		padding: 0.75rem 0.75rem 0;
	}

	main > :global(.actions) {
		margin-top: auto;
	}
</style>
