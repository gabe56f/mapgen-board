<script lang="ts">
	const paths = {
		play: 'M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z',
		pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
		speaker:
			'M3 9v6h4l6 5V4L7 9zM15.5 8.5v7a4 4 0 0 0 0-7zM15.5 3.8v2.1a6.5 6.5 0 0 1 0 12.2v2.1a8.5 8.5 0 0 0 0-16.4z',
		muted:
			'M3 9v6h4l6 5V4L7 9zM22 9.4 20.6 8 18.5 10.1 16.4 8 15 9.4l2.1 2.1L15 13.6l1.4 1.4 2.1-2.1 2.1 2.1 1.4-1.4-2.1-2.1z',
		fullscreen: 'M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z'
	};

	let { name, label }: { name: keyof typeof paths; label?: string } = $props();
</script>

<svg
	viewBox="0 0 24 24"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : 'true'}
>
	<path d={paths[name]} />
</svg>

<style>
	svg {
		display: block;
		width: 1.4rem;
		height: 1.4rem;
		fill: currentColor;
	}
</style>
