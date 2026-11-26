<!--
	Layout for form-based calculators: header with a back link, the live result,
	then the input card. The result sits above the inputs so it stays in view
	while the on-screen keyboard is open.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';

	let { title, result, children }: { title: string; result: Snippet; children: Snippet } = $props();
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>

<main>
	<header>
		<a class="back" href={resolve('/')} aria-label="뒤로">
			<svg
				aria-hidden="true"
				width="20"
				height="20"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.9"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M15 5l-7 7 7 7" />
			</svg>
		</a>
		<h1>{title}</h1>
	</header>

	{@render result()}

	<form class="card" onsubmit={(e) => e.preventDefault()}>
		{@render children()}
	</form>
</main>

<style>
	main {
		max-width: 480px;
		margin: 0 auto;
		padding: 20px 16px var(--space-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	header {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
	}

	h1 {
		font-size: 17px;
		font-weight: 600;
		line-height: 1.24;
	}

	.back {
		width: 44px;
		height: 44px;
		border-radius: var(--radius-pill);
		background: var(--chip);
		color: var(--text);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		padding: var(--space-lg) var(--space-md);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}
</style>
