<script lang="ts">
	import Chips from '#lib/components/Chips.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { formatWon, koreanWon } from '#lib/format.ts';
	import { computeTip } from '#lib/simple/simple.ts';

	const tipPresets = [0, 10, 15, 18, 20];

	let amount = $state('');
	let percent = $state('10');
	let people = $state('2');

	const value = $derived(Number(amount) || 0);
	const headcount = $derived(parseInt(people, 10) || 0);
	const missing = $derived(
		!value
			? '결제 금액을 입력하세요'
			: percent === ''
				? '팁 비율을 입력하세요'
				: !headcount
					? '인원을 입력하세요'
					: ''
	);
	const outcome = $derived(computeTip(value, parseFloat(percent) || 0, headcount));
	const won = (n: number) => (missing ? '—' : `${formatWon(n)}원`);
</script>

<ToolPage title="팁 계산기">
	{#snippet result()}
		<ResultCard
			label="1인당"
			value={missing ? null : formatWon(outcome.perPerson)}
			unit="원"
			note={missing ||
				(headcount > 1 ? `${headcount}명이 나눠 내는 금액 · 원 단위 올림` : '혼자 내는 금액')}
			rows={[
				{ label: '결제 금액', value: won(value) },
				{ label: '팁', value: won(outcome.tip) }
			]}
			total={{ label: '총액', value: won(outcome.total) }}
		/>
	{/snippet}

	<NumberField
		id="amount"
		label="결제 금액"
		unit="원"
		bind:value={amount}
		hint={koreanWon(value)}
	/>

	<NumberField
		id="percent"
		label="팁 비율"
		unit="%"
		bind:value={percent}
		decimals={1}
		maxIntDigits={3}
		step={{ size: 1, label: '1%' }}
		max={100}
	>
		<Chips
			items={tipPresets.map((p) => ({
				label: `${p}%`,
				pressed: percent === String(p),
				onclick: () => (percent = String(p))
			}))}
		/>
	</NumberField>

	<NumberField
		id="people"
		label="인원"
		unit="명"
		bind:value={people}
		maxIntDigits={2}
		step={{ size: 1, label: '1명' }}
		min={1}
		max={99}
	/>
</ToolPage>
