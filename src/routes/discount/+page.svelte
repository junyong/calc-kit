<script lang="ts">
	import Chips from '#lib/components/Chips.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { formatWon, koreanWon } from '#lib/format.ts';
	import { computeDiscount } from '#lib/simple/simple.ts';

	const MAX_AMOUNT = 9_999_999_999_999;
	const ratePresets = [10, 20, 30, 50, 70];

	let price = $state('');
	let rate = $state('20');

	const value = $derived(Number(price) || 0);
	const pct = $derived(parseFloat(rate) || 0);
	const missing = $derived(!value ? '원가를 입력하세요' : rate === '' ? '할인율을 입력하세요' : '');
	const outcome = $derived(computeDiscount(value, pct));
	const won = (n: number) => (missing ? '—' : `${formatWon(n)}원`);
</script>

<ToolPage title="할인 계산기">
	{#snippet result()}
		<ResultCard
			label="할인가"
			value={missing ? null : formatWon(outcome.final)}
			unit="원"
			note={missing || `${formatWon(outcome.saved)}원 절약 (${pct}% 할인)`}
			rows={[
				{ label: '원가', value: won(value) },
				{ label: '할인 금액', value: missing ? '—' : `−${formatWon(outcome.saved)}원` }
			]}
		/>
	{/snippet}

	<NumberField id="price" label="원가" unit="원" bind:value={price} hint={koreanWon(value)}>
		<Chips
			items={[
				...[
					{ label: '+1만', step: 10_000 },
					{ label: '+10만', step: 100_000 },
					{ label: '+100만', step: 1_000_000 }
				].map((s) => ({
					label: s.label,
					onclick: () => (price = String(Math.min(value + s.step, MAX_AMOUNT)))
				})),
				{ label: '지우기', onclick: () => (price = '') }
			]}
		/>
	</NumberField>

	<NumberField
		id="rate"
		label="할인율"
		unit="%"
		bind:value={rate}
		decimals={1}
		maxIntDigits={3}
		step={{ size: 1, label: '1%' }}
		max={100}
	>
		<Chips
			items={ratePresets.map((p) => ({
				label: `${p}%`,
				pressed: rate === String(p),
				onclick: () => (rate = String(p))
			}))}
		/>
	</NumberField>
</ToolPage>
