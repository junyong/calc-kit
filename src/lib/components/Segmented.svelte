<!-- Single choice among a few options, shown as equal-width pills. -->
<script lang="ts" generics="T extends string">
	let {
		legend,
		options,
		value = $bindable()
	}: { legend: string; options: { id: T; label: string }[]; value: T } = $props();
</script>

<fieldset>
	<legend>{legend}</legend>
	<div class="options" style:--cols={options.length}>
		{#each options as option (option.id)}
			<button type="button" aria-pressed={option.id === value} onclick={() => (value = option.id)}>
				{option.label}
			</button>
		{/each}
	</div>
</fieldset>

<style>
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		padding: 0;
		margin-bottom: var(--space-xs);
		font-size: 14px;
		font-weight: 600;
		line-height: 1.29;
		letter-spacing: -0.224px;
		color: var(--text-secondary);
	}

	.options {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		gap: var(--space-xs);
	}

	button {
		height: 44px;
		padding: 0 var(--space-xs);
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
