<script lang="ts">
	import Chips from '#lib/components/Chips.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { formatWon, koreanWon } from '#lib/format.ts';
	import {
		computeSavings,
		TAX_PER_MILLE,
		type SavingsKind,
		type TaxType
	} from '#lib/savings/savings.ts';

	const MAX_AMOUNT = 9_999_999_999_999;
	const kinds: { id: SavingsKind; label: string }[] = [
		{ id: 'deposit', label: '예금' },
		{ id: 'installment', label: '적금' }
	];
	const interestTypes: { id: 'simple' | 'compound'; label: string }[] = [
		{ id: 'simple', label: '단리' },
		{ id: 'compound', label: '월복리' }
	];
	const taxTypes: { id: TaxType; label: string }[] = [
		{ id: 'normal', label: '일반과세' },
		{ id: 'preferential', label: '세금우대' },
		{ id: 'exempt', label: '비과세' }
	];
	const monthPresets = [6, 12, 24, 36];

	let kind = $state<SavingsKind>('deposit');
	let amount = $state('');
	let rate = $state('3');
	let months = $state('12');
	let interestType = $state<'simple' | 'compound'>('simple');
	let tax = $state<TaxType>('normal');

	const value = $derived(Number(amount) || 0);
	const period = $derived(parseInt(months, 10) || 0);
	const missing = $derived(
		!value
			? `${kind === 'deposit' ? '예치금액' : '월 납입액'}을 입력하세요`
			: rate === ''
				? '금리를 입력하세요'
				: !period
					? '기간을 입력하세요'
					: ''
	);
	const outcome = $derived(
		computeSavings({
			kind,
			amount: value,
			rate: parseFloat(rate) || 0,
			months: period,
			compound: interestType === 'compound',
			tax
		})
	);
	const taxPercent = $derived(TAX_PER_MILLE[tax] / 10);
	const won = (n: number) => (missing ? '—' : `${formatWon(n)}원`);
</script>

<ToolPage title="예적금 계산기">
	{#snippet result()}
		<ResultCard
			label="세후 수령액"
			value={missing ? null : formatWon(outcome.payout)}
			unit="원"
			note={missing ||
				`${period}개월 · ${interestType === 'compound' ? '월복리' : '단리'} · 이자과세 ${taxPercent}%`}
			rows={[
				{ label: '원금 합계', value: won(outcome.principal), dot: 'accent' },
				{ label: '세전 이자', value: won(outcome.interest), dot: 'muted' },
				{ label: '이자과세', value: missing ? '—' : `−${formatWon(outcome.tax)}원` }
			]}
			total={{ label: '세후 이자', value: won(outcome.interest - outcome.tax) }}
		/>
	{/snippet}

	<Segmented legend="상품" options={kinds} bind:value={kind} />

	<NumberField
		id="amount"
		label={kind === 'deposit' ? '예치금액' : '월 납입액'}
		unit="원"
		bind:value={amount}
		hint={koreanWon(value)}
	>
		<Chips
			items={[
				...[
					{ label: '+10만', step: 100_000 },
					{ label: '+100만', step: 1_000_000 },
					{ label: '+1,000만', step: 10_000_000 }
				].map((s) => ({
					label: s.label,
					onclick: () => (amount = String(Math.min(value + s.step, MAX_AMOUNT)))
				})),
				{ label: '지우기', onclick: () => (amount = '') }
			]}
		/>
	</NumberField>

	<NumberField
		id="rate"
		label="연 이자율"
		unit="%"
		bind:value={rate}
		decimals={2}
		maxIntDigits={2}
		step={{ size: 0.1, label: '0.1%p' }}
		max={99.9}
	/>

	<NumberField id="months" label="기간" unit="개월" bind:value={months} maxIntDigits={3}>
		<Chips
			items={monthPresets.map((m) => ({
				label: `${m}개월`,
				pressed: months === String(m),
				onclick: () => (months = String(m))
			}))}
		/>
	</NumberField>

	<Segmented legend="이자 계산" options={interestTypes} bind:value={interestType} />
	<Segmented legend="과세 구분" options={taxTypes} bind:value={tax} />
</ToolPage>
