<script lang="ts">
	import { onMount } from 'svelte';
	import Chips from '#lib/components/Chips.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { convertCurrency, currencies, type Direction } from '#lib/exchange/exchange.ts';
	import { formatDecimal, formatWon, koreanWon } from '#lib/format.ts';

	const RATES_KEY = 'exchange.rates';

	let code = $state('USD');
	let direction = $state<Direction>('toWon');
	let rate = $state('');
	let amount = $state('');
	// Last rate the user entered for each currency, so it survives a reload.
	let saved: Record<string, string> = {};

	const currency = $derived(currencies.find((c) => c.code === code) ?? currencies[0]);
	const perLabel = $derived(`${currency.per} ${currency.code}`);
	const rateValue = $derived(parseFloat(rate));
	const value = $derived(Number(amount) || 0);
	const converted = $derived(convertCurrency(value, rateValue, currency, direction));
	const missing = $derived(
		rate === '' || !(rateValue > 0) ? '환율을 입력하세요' : !value ? '금액을 입력하세요' : ''
	);

	const foreign = (n: number) => `${formatDecimal(n, currency.decimals)} ${currency.code}`;
	const won = (n: number) => `${formatWon(n)}원`;

	onMount(() => {
		try {
			saved = JSON.parse(localStorage.getItem(RATES_KEY) ?? '{}') as Record<string, string>;
		} catch {
			// Storage can be unavailable (private mode); rates are then kept for this visit only.
		}
		rate = saved[code] ?? '';
	});

	function pickCurrency(next: string) {
		code = next;
		rate = saved[next] ?? '';
	}

	// Remember each edit to the rate under the current currency.
	$effect(() => {
		const next = rate;
		if ((saved[code] ?? '') === next) return;
		saved = { ...saved, [code]: next };
		try {
			localStorage.setItem(RATES_KEY, JSON.stringify(saved));
		} catch {
			// See onMount.
		}
	});
</script>

<ToolPage title="환율 계산기">
	{#snippet result()}
		<ResultCard
			label={direction === 'toWon' ? '원화' : currency.name}
			value={missing || converted === null
				? null
				: direction === 'toWon'
					? formatWon(converted)
					: formatDecimal(converted, currency.decimals)}
			unit={direction === 'toWon' ? '원' : currency.code}
			note={missing || `${perLabel} = ${formatDecimal(rateValue)}원 기준 · 참고용`}
			rows={[
				{
					label: '입력 금액',
					value: missing ? '—' : direction === 'toWon' ? foreign(value) : won(value)
				}
			]}
		/>
	{/snippet}

	<fieldset>
		<legend>통화</legend>
		<Chips
			cols={4}
			items={currencies.map((c) => ({
				label: c.code,
				pressed: c.code === code,
				onclick: () => pickCurrency(c.code)
			}))}
		/>
	</fieldset>

	<Segmented
		legend="변환 방향"
		options={[
			{ id: 'toWon', label: `${currency.code} → 원` },
			{ id: 'toForeign', label: `원 → ${currency.code}` }
		]}
		bind:value={direction}
	/>

	<NumberField
		id="rate"
		label="환율 ({perLabel}당)"
		unit="원"
		bind:value={rate}
		decimals={2}
		maxIntDigits={6}
		step={{ size: 1, label: '1원' }}
		hint="은행 앱의 살 때·송금 환율을 넣으면 실제 금액에 가깝습니다"
	/>

	<NumberField
		id="amount"
		label={direction === 'toWon' ? `금액 (${currency.name})` : '금액 (원화)'}
		unit={direction === 'toWon' ? currency.code : '원'}
		bind:value={amount}
		decimals={direction === 'toWon' ? currency.decimals : 0}
		hint={direction === 'toWon' ? undefined : koreanWon(value)}
	>
		<Chips items={[{ label: '지우기', onclick: () => (amount = '') }]} />
	</NumberField>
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
</style>
