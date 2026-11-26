<!-- A row of small pill buttons for quick picks. `pressed` marks the current preset. -->
<script lang="ts">
	type Chip = { label: string; onclick: () => void; pressed?: boolean };

	let { items, cols }: { items: Chip[]; cols?: number } = $props();
</script>

<div class="chips" style:--cols={cols ?? items.length}>
	{#each items as item (item.label)}
		<button type="button" aria-pressed={item.pressed} onclick={item.onclick}>{item.label}</button>
	{/each}
</div>

<style>
	.chips {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: var(--space-xs);
	}

	button {
		height: 36px;
		padding: 0;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
		color: var(--text);
		font-size: 14px;
		letter-spacing: -0.224px;
	}

	button[aria-pressed='true'] {
		border: 2px solid var(--color-primary-focus);
		font-weight: 600;
	}
</style>
