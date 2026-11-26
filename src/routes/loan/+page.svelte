<script lang="ts">
	import Chips from '#lib/components/Chips.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { formatWon, koreanWon } from '#lib/format.ts';
	import { computeLoan, type Method } from '#lib/loan/loan.ts';

	const methods: { id: Method; label: string }[] = [
		{ id: 'equal', label: '원리금균등' },
		{ id: 'principal', label: '원금균등' },
		{ id: 'bullet', label: '만기일시' }
	];

	const monthlyLabels: Record<Method, string> = {
		equal: '월 상환금',
		principal: '첫 달 상환금',
		bullet: '월 이자'
	};

	const MAX_AMOUNT = 9_999_999_999_999;
	const amountSteps = [
		{ label: '+100만', value: 1_000_000 },
		{ label: '+1,000만', value: 10_000_000 },
		{ label: '+1억', value: 100_000_000 }
	];
	const yearPresets = [5, 10, 20, 30, 40];

	let amount = $state('100000000');
	let rate = $state('4.5');
	let years = $state('30');
	let method: Method = $state('equal');

	const principal = $derived(Number(amount) || 0);
	const months = $derived((parseInt(years, 10) || 0) * 12);
	// An empty field means "still typing"; show a prompt instead of a 0원 result.
	const missing = $derived(
		!principal
			? '대출금을 입력하세요'
			: rate === ''
				? '금리를 입력하세요'
				: !months
					? '기간을 입력하세요'
					: ''
	);
	const outcome = $derived(computeLoan(principal, parseFloat(rate) || 0, months / 12, method));
	const principalPct = $derived(
		outcome.total > 0 ? Math.round((principal / outcome.total) * 1000) / 10 : 100
	);
	const note = $derived(
		missing ||
			(method === 'equal'
				? `매달 같은 금액을 ${months}개월 동안 상환`
				: method === 'principal'
					? '원금은 매달 같고, 이자는 점점 줄어듭니다'
					: `만기에 원금 ${koreanWon(principal)}을 한 번에 상환`)
	);
	const won = (n: number) => (missing ? '—' : `${formatWon(n)}원`);
</script>

<ToolPage title="대출 계산기">
	{#snippet result()}
		<ResultCard
			label={monthlyLabels[method]}
			value={missing ? null : formatWon(outcome.monthly)}
			unit="원"
			{note}
			rows={[
				{ label: '원금', value: won(principal), dot: 'accent' },
				{ label: '총 이자', value: won(outcome.interest), dot: 'muted' }
			]}
			total={{ label: '총 상환금액', value: won(outcome.total) }}
		>
			<div class="bar" aria-hidden="true">
				<span style:width="{missing ? 0 : principalPct}%"></span>
			</div>
		</ResultCard>
	{/snippet}

	<NumberField id="amount" label="대출금" unit="원" bind:value={amount} hint={koreanWon(principal)}>
		<Chips
			items={[
				...amountSteps.map((s) => ({
					label: s.label,
					onclick: () => (amount = String(Math.min(principal + s.value, MAX_AMOUNT)))
				})),
				{ label: '지우기', onclick: () => (amount = '') }
			]}
		/>
	</NumberField>

	<NumberField
		id="rate"
		label="연 금리"
		unit="%"
		bind:value={rate}
		decimals={2}
		maxIntDigits={2}
		step={{ size: 0.1, label: '0.1%p' }}
		max={99.9}
	/>

	<NumberField id="years" label="기간" unit="년" bind:value={years} maxIntDigits={2}>
		<Chips
			items={yearPresets.map((y) => ({
				label: `${y}년`,
				pressed: years === String(y),
				onclick: () => (years = String(y))
			}))}
		/>
	</NumberField>

	<Segmented legend="상환 방식" options={methods} bind:value={method} />
</ToolPage>

<style>
	.bar {
		display: flex;
		height: 8px;
		border-radius: var(--radius-pill);
		overflow: hidden;
		background: var(--color-body-muted);
	}

	.bar span {
		background: var(--color-primary-on-dark);
	}
</style>
