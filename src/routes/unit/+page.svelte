<script lang="ts">
	import Chips from '#lib/components/Chips.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import SelectField from '#lib/components/SelectField.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { categories, convert, formatValue } from '#lib/units/units.ts';

	let categoryId = $state('length');
	let fromId = $state('cm');
	let toId = $state('in');
	let amount = $state('1');

	const category = $derived(categories.find((c) => c.id === categoryId) ?? categories[0]);
	const from = $derived(category.units.find((u) => u.id === fromId) ?? category.units[0]);
	const to = $derived(category.units.find((u) => u.id === toId) ?? category.units[1]);
	const unitOptions = $derived(
		category.units.map((u) => ({ id: u.id, label: `${u.name} (${u.symbol})` }))
	);
	const value = $derived(parseFloat(amount));
	const valid = $derived(!Number.isNaN(value));

	function pickCategory(id: string) {
		const next = categories.find((c) => c.id === id);
		if (!next) return;
		categoryId = id;
		fromId = next.units[0].id;
		toId = next.units[1].id;
	}

	function swap() {
		[fromId, toId] = [toId, fromId];
	}
</script>

<ToolPage title="단위 변환기">
	{#snippet result()}
		<ResultCard
			label={to.name}
			value={valid ? formatValue(convert(value, from, to)) : null}
			unit={to.symbol}
			note={valid ? `${formatValue(value)} ${from.symbol} 기준` : '값을 입력하세요'}
			rows={category.units
				.filter((u) => u.id !== from.id && u.id !== to.id)
				.map((u) => ({
					label: u.name,
					value: valid ? `${formatValue(convert(value, from, u))} ${u.symbol}` : '—'
				}))}
		/>
	{/snippet}

	<fieldset>
		<legend>종류</legend>
		<Chips
			cols={4}
			items={categories.map((c) => ({
				label: c.name,
				pressed: c.id === categoryId,
				onclick: () => pickCategory(c.id)
			}))}
		/>
	</fieldset>

	<NumberField
		id="amount"
		label="값"
		unit={from.symbol}
		bind:value={amount}
		decimals={6}
		maxIntDigits={15}
		allowNegative={categoryId === 'temperature'}
	>
		{#if categoryId === 'temperature'}
			<Chips
				items={[
					{
						label: '± 부호 바꾸기',
						onclick: () => (amount = amount.startsWith('-') ? amount.slice(1) : `-${amount}`)
					}
				]}
			/>
		{/if}
	</NumberField>

	<div class="units">
		<SelectField id="from" label="변환할 단위" options={unitOptions} bind:value={fromId} />
		<button type="button" class="swap" aria-label="단위 바꾸기" onclick={swap}>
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
				<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4" />
			</svg>
		</button>
		<SelectField id="to" label="결과 단위" options={unitOptions} bind:value={toId} />
	</div>
</ToolPage>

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

	.units {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	.swap {
		align-self: center;
		width: 44px;
		height: 44px;
		border: 0;
		border-radius: var(--radius-pill);
		background: var(--key-fn);
		color: var(--key-fn-text);
		display: flex;
		align-items: center;
		justify-content: center;
	}
</style>
