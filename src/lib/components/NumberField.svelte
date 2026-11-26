<!--
	Pill-shaped numeric input. `value` is a raw string ("1234.5", "" while empty);
	separators are only added for display. With `step`, −/+ buttons flank the pill.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { caretAfter, display, sanitize, stepRaw } from '#lib/number-input.ts';

	let {
		id,
		label,
		unit,
		value = $bindable(),
		decimals = 0,
		maxIntDigits = 13,
		step,
		min = 0,
		max = Infinity,
		allowNegative = false,
		hint,
		children
	}: {
		id: string;
		label: string;
		unit?: string;
		value: string;
		decimals?: number;
		maxIntDigits?: number;
		/** Enables −/+ buttons; `label` is the accessible name suffix, e.g. "0.1%p". */
		step?: { size: number; label: string };
		min?: number;
		max?: number;
		allowNegative?: boolean;
		hint?: string;
		/** Extra controls under the field, such as quick-pick chips. */
		children?: Snippet;
	} = $props();

	function onInput(e: Event & { currentTarget: HTMLInputElement }) {
		const el = e.currentTarget;
		const before = el.value.slice(0, el.selectionStart ?? el.value.length);
		value = sanitize(el.value, decimals, maxIntDigits, allowNegative);
		// Rewrite even when `value` did not change, so rejected characters disappear.
		el.value = display(value);
		const caret = caretAfter(el.value, before);
		el.setSelectionRange(caret, caret);
	}
</script>

<div class="field">
	<label for={id}>{label}</label>
	<div class="row">
		{#if step}
			<button
				type="button"
				class="step"
				aria-label="{label} {step.label} 내리기"
				onclick={() => (value = stepRaw(value, -step.size, min, max, decimals))}
			>
				−
			</button>
		{/if}
		<div class="input">
			<input
				{id}
				inputmode={decimals ? 'decimal' : 'numeric'}
				autocomplete="off"
				value={display(value)}
				oninput={onInput}
			/>
			{#if unit}<span class="unit">{unit}</span>{/if}
		</div>
		{#if step}
			<button
				type="button"
				class="step"
				aria-label="{label} {step.label} 올리기"
				onclick={() => (value = stepRaw(value, step.size, min, max, decimals))}
			>
				+
			</button>
		{/if}
	</div>
	{#if hint !== undefined}<span class="hint">{hint}</span>{/if}
	{@render children?.()}
</div>

<style>
	.field {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	label {
		font-size: 14px;
		font-weight: 600;
		line-height: 1.29;
		letter-spacing: -0.224px;
		color: var(--text-secondary);
	}

	.row {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
	}

	.input {
		flex-grow: 1;
		/* Let the pill shrink below the input's intrinsic width so the row fits. */
		min-width: 0;
		display: flex;
		align-items: center;
		height: 44px;
		padding: 0 20px;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	.input:focus-within {
		outline: 2px solid var(--color-primary-focus);
		outline-offset: 2px;
	}

	input {
		flex-grow: 1;
		min-width: 0;
		border: 0;
		outline: 0;
		background: transparent;
		font: inherit;
		font-size: 21px;
		font-weight: 600;
		letter-spacing: 0.231px;
		font-variant-numeric: tabular-nums;
		color: var(--text);
		text-align: right;
	}

	/* The wrapper draws the focus ring for the whole pill. */
	input:focus-visible {
		outline: 0;
	}

	.unit {
		margin-left: var(--space-xs);
		color: var(--text-secondary);
	}

	.step {
		flex-shrink: 0;
		width: 44px;
		height: 44px;
		border: 0;
		border-radius: var(--radius-pill);
		background: var(--key-fn);
		color: var(--key-fn-text);
		font-size: 21px;
	}

	.hint {
		min-height: 16px;
		padding-right: 20px;
		font-size: 12px;
		letter-spacing: -0.12px;
		color: var(--text-secondary);
		text-align: right;
	}
</style>
