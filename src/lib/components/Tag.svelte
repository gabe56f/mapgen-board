<script lang="ts">
	import type { TagInfo } from '#lib/types.ts';

	interface Props {
		tag: TagInfo;
		tone?: 'match' | 'avoid';
		note?: string;
		prefix?: string;
	}

	let { tag, tone, note, prefix }: Props = $props();

	const id = $props.id();
	const GAP = 8;
	let button: HTMLButtonElement;
	let tip: HTMLDivElement;

	const split = $derived(tag.name.indexOf('/'));
	const group = $derived(tag.name.slice(0, Math.max(split, 0)));
	const label = $derived(tag.name.slice(split + 1));

	function show() {
		if (tip.matches(':popover-open')) return;
		tip.showPopover();
		const anchor = button.getBoundingClientRect();
		const { width, height } = tip.getBoundingClientRect();
		const room = document.documentElement.clientWidth - width - GAP;
		const centred = anchor.left + (anchor.width - width) / 2;
		const below = anchor.bottom + GAP;
		const fits = below + height <= document.documentElement.clientHeight;
		tip.style.left = `${Math.max(GAP, Math.min(centred, room)) + scrollX}px`;
		tip.style.top = `${(fits ? below : anchor.top - height - GAP) + scrollY}px`;
	}

	const hide = () => tip.hidePopover();
</script>

<!-- Touch has no hover, so there a tap opens the tip and a tap elsewhere closes it. -->
<button
	bind:this={button}
	type="button"
	class={['tag', tone]}
	aria-describedby={id}
	onpointerenter={(e) => e.pointerType === 'mouse' && show()}
	onpointerleave={(e) => e.pointerType === 'mouse' && hide()}
	onfocus={() => button.matches(':focus-visible') && show()}
	onblur={hide}
	onclick={show}
>
	{#if group}<span class="group">{group}</span>{/if}
	<span class="name">{prefix} {label}</span>
</button>

<div bind:this={tip} {id} popover="auto" role="tooltip">
	{#if note}<strong class={tone}>{note}</strong>{/if}
	{tag.description ?? 'No description for this tag yet.'}
</div>

<style>
	.tag {
		display: inline-flex;
		max-width: 100%;
		padding: 0;
		border: 0;
		border-radius: 6px;
		overflow: hidden;
		background: var(--bg-3);
		font-size: 0.875rem;
	}

	.tag:hover {
		background: var(--bg-1);
	}

	span {
		padding: 0.25rem 0.6rem;
	}

	.group {
		background: var(--dark);
		color: var(--muted);
	}

	.tag.match .name {
		background: var(--good);
		color: var(--dark);
	}

	.tag.avoid .name {
		background: var(--bad);
		color: var(--dark);
	}

	[popover] {
		position: absolute;
		inset: auto;
		width: max-content;
		max-width: min(20rem, calc(100vw - 16px));
		margin: 0;
		padding: 0.6rem 0.8rem;
		border: 0;
		border-radius: 8px;
		background: var(--dark);
		box-shadow: 0 4px 20px rgb(0 0 0 / 0.5);
		color: var(--content);
		font-size: 0.9375rem;
	}

	strong {
		display: block;
		color: var(--good);
	}

	strong.avoid {
		color: var(--bad);
	}
</style>
