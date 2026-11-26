<script lang="ts">
	import Chips from '#lib/components/Chips.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { formatWon, koreanWon } from '#lib/format.ts';
	import { computeVat, VAT_PERCENT, type VatMode } from '#lib/simple/simple.ts';

	const MAX_AMOUNT = 9_999_999_999_999;
	const modes: { id: VatMode; label: string }[] = [
		{ id: 'exclusive', label: '부가세 별도' },
		{ id: 'inclusive', label: '부가세 포함' }
	];

	let amount = $state('');
	let mode: VatMode = $state('exclusive');

	const value = $derived(Number(amount) || 0);
	const outcome = $derived(computeVat(value, mode));
	const won = (n: number) => (value ? `${formatWon(n)}원` : '—');
</script>

<ToolPage title="부가세 계산기">
	{#snippet result()}
		<ResultCard
			label="부가세"
			value={value ? formatWon(outcome.vat) : null}
			unit="원"
			note={value ? `세율 ${VAT_PERCENT}% · 원 미만 절사` : '금액을 입력하세요'}
			rows={[
				{ label: '공급가액', value: won(outcome.supply) },
				{ label: '부가세', value: won(outcome.vat) }
			]}
			total={{ label: '합계금액', value: won(outcome.total) }}
		/>
	{/snippet}

	<Segmented legend="입력 금액" options={modes} bind:value={mode} />

	<NumberField
		id="amount"
		label={mode === 'exclusive' ? '공급가액' : '합계금액'}
		unit="원"
		bind:value={amount}
		hint={koreanWon(value)}
	>
		<Chips
			items={[
				...[
					{ label: '+1만', step: 10_000 },
					{ label: '+10만', step: 100_000 },
					{ label: '+100만', step: 1_000_000 }
				].map((s) => ({
					label: s.label,
					onclick: () => (amount = String(Math.min(value + s.step, MAX_AMOUNT)))
				})),
				{ label: '지우기', onclick: () => (amount = '') }
			]}
		/>
	</NumberField>
</ToolPage>
