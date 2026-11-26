<!--
	Dark result tile: a headline figure, a note, then labelled rows.
	`value: null` means the inputs are incomplete; `note` then explains what is missing.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	type Row = { label: string; value: string; dot?: 'accent' | 'muted' };

	let {
		label,
		value,
		unit,
		note,
		rows = [],
		total,
		children
	}: {
		label: string;
		value: string | null;
		unit?: string;
		note: string;
		rows?: Row[];
		total?: Row;
		/** Rendered between the headline and the rows, e.g. a proportion bar. */
		children?: Snippet;
	} = $props();

	// Shrink long figures (big numbers, dates) so they fit on one line where possible.
	const size = $derived((value?.length ?? 0) > 22 ? 24 : (value?.length ?? 0) > 14 ? 32 : 40);
</script>

<section aria-labelledby="result-title">
	<!-- Announce only the headline: the whole card would be re-read on every keystroke. -->
	<div class="headline" aria-live="polite">
		<h2 id="result-title">{label}</h2>
		<p class="value" style:font-size="{size}px">
			{#if value === null}—{:else}{value}{#if unit}<span>{unit}</span>{/if}{/if}
		</p>
		<p class="note">{note}</p>
	</div>

	{@render children?.()}

	{#if rows.length || total}
		<dl>
			{#each rows as row (row.label)}
				<div class="row">
					<dt>
						{#if row.dot}<span class="dot {row.dot}" aria-hidden="true"></span>{/if}{row.label}
					</dt>
					<dd>{row.value}</dd>
				</div>
			{/each}
			{#if total}
				{#if rows.length}<div class="divider"></div>{/if}
				<div class="row total">
					<dt>{total.label}</dt>
					<dd>{total.value}</dd>
				</div>
			{/if}
		</dl>
	{/if}
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		padding: var(--space-lg);
		border-radius: var(--radius-lg);
		background: var(--tile);
		color: var(--color-on-dark);
		font-variant-numeric: tabular-nums;
	}

	.headline {
		display: flex;
		flex-direction: column;
		gap: var(--space-xxs);
	}

	h2,
	.note,
	dt {
		font-size: 14px;
		letter-spacing: -0.224px;
		color: var(--color-body-muted);
	}

	h2 {
		font-weight: 600;
		line-height: 1.29;
	}

	.note {
		line-height: 1.43;
	}

	.value {
		font-family: var(--font-display);
		font-size: 40px;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.28px;
		overflow-wrap: anywhere;
	}

	.value span {
		margin-left: var(--space-xxs);
		font-size: 21px;
		letter-spacing: 0.231px;
	}

	dl {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm);
	}

	dt {
		flex-shrink: 0;
		display: flex;
		align-items: center;
		gap: var(--space-xs);
	}

	dd {
		min-width: 0;
		margin: 0;
		text-align: right;
		/* Long values such as binary numbers wrap instead of overflowing. */
		overflow-wrap: anywhere;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: var(--radius-pill);
		background: var(--color-body-muted);
	}

	.dot.accent {
		background: var(--color-primary-on-dark);
	}

	.divider {
		height: 1px;
		background: rgba(255, 255, 255, 0.12);
	}

	.total dt {
		font-size: 17px;
		font-weight: 600;
		letter-spacing: -0.374px;
		color: var(--color-on-dark);
	}

	.total dd {
		font-size: 21px;
		font-weight: 600;
		letter-spacing: 0.231px;
	}
</style>
