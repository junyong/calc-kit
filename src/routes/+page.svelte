<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { tools } from '#lib/tools.ts';
	import { loadUsage, pickFrequent, recordUse, type Usage } from '#lib/usage.ts';

	const FREQUENT_LIMIT = 2;

	// Usage lives in this browser only, so the prerendered page starts with the defaults.
	let usage = $state<Usage>({});
	onMount(() => (usage = loadUsage()));

	const defaults = tools.filter((t) => t.pinned);
	const pinned = $derived(pickFrequent(tools, usage, defaults, FREQUENT_LIMIT));
	// The full list keeps every calculator in a fixed place, even ones shown above.
	const rest = tools;
</script>

<svelte:head>
	<title>계산기</title>
</svelte:head>

{#snippet icon(d: string, size: number)}
	<svg
		aria-hidden="true"
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path {d} />
	</svg>
{/snippet}

<main>
	<header>
		<h1>계산기</h1>
		<p class="sub">필요한 계산을 골라 바로 시작하세요</p>
	</header>

	<section aria-labelledby="pinned-title">
		<h2 id="pinned-title">자주 쓰는</h2>
		<div class="grid">
			{#each pinned as tool, i (tool.slug)}
				{#if tool.route}
					<a
						class="card tile"
						class:alt={i % 2 === 1}
						href={resolve(tool.route)}
						onclick={() => recordUse(tool.slug)}
					>
						<span class="icon">{@render icon(tool.icon, 28)}</span>
						<span class="label">
							<span class="name">{tool.name}</span>
							<span class="desc">{tool.desc}</span>
						</span>
					</a>
				{:else}
					<div class="card tile disabled" class:alt={i % 2 === 1} aria-disabled="true">
						<span class="icon">{@render icon(tool.icon, 28)}</span>
						<span class="label">
							<span class="name">{tool.name}</span>
							<span class="desc">준비 중</span>
						</span>
					</div>
				{/if}
			{/each}
		</div>
	</section>

	<section aria-labelledby="all-title">
		<h2 id="all-title">전체 계산기</h2>
		<div class="grid">
			{#each rest as tool (tool.slug)}
				{#if tool.route}
					<a class="card plain" href={resolve(tool.route)} onclick={() => recordUse(tool.slug)}>
						<span class="icon">{@render icon(tool.icon, 24)}</span>
						<span class="label">
							<span class="name">{tool.name}</span>
							<span class="desc">{tool.desc}</span>
						</span>
					</a>
				{:else}
					<div class="card plain disabled" aria-disabled="true">
						<span class="icon">{@render icon(tool.icon, 24)}</span>
						<span class="label">
							<span class="name">{tool.name}</span>
							<span class="desc">준비 중</span>
						</span>
					</div>
				{/if}
			{/each}
		</div>
	</section>
</main>

<style>
	main {
		max-width: 720px;
		margin: 0 auto;
		padding: var(--space-xl) 16px var(--space-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	header {
		display: flex;
		flex-direction: column;
		gap: var(--space-xxs);
	}

	h1 {
		font-family: var(--font-display);
		font-size: 34px;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.374px;
	}

	.sub,
	h2 {
		font-size: 14px;
		line-height: 1.43;
		letter-spacing: -0.224px;
		color: var(--text-secondary);
	}

	h2 {
		font-weight: 600;
		margin-bottom: var(--space-xs);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: var(--space-sm);
	}

	.card {
		padding: var(--space-md);
		border-radius: var(--radius-lg);
		text-decoration: none;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}

	.tile {
		height: 132px;
		background: var(--tile);
		color: var(--color-on-dark);
	}

	.tile.alt {
		background: var(--tile-alt);
	}

	.tile .icon {
		color: var(--accent-on-tile);
	}

	.tile .desc {
		color: var(--color-body-muted);
	}

	.plain {
		height: 104px;
		background: var(--surface);
		color: var(--text);
		border: 1px solid var(--line);
	}

	.plain .icon {
		color: var(--link);
	}

	.plain .desc {
		color: var(--text-secondary);
	}

	.disabled {
		opacity: 0.5;
	}

	.icon {
		display: flex;
	}

	.label {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.name {
		font-size: 17px;
		font-weight: 600;
		line-height: 1.24;
		letter-spacing: -0.374px;
	}

	.desc {
		font-size: 12px;
		line-height: 1.3;
		letter-spacing: -0.12px;
	}
</style>
