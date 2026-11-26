<script lang="ts">
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { formatDecimal } from '#lib/format.ts';
	import { computePercent, type PercentMode } from '#lib/simple/simple.ts';

	const modes: { id: PercentMode; label: string }[] = [
		{ id: 'of', label: '값의 %' },
		{ id: 'ratio', label: '비율' },
		{ id: 'change', label: '증감률' }
	];

	const copy: Record<
		PercentMode,
		{ a: string; b: string; bUnit?: string; result: string; unit?: string }
	> = {
		of: { a: '전체 값', b: '비율', bUnit: '%', result: '결과' },
		ratio: { a: '부분 값', b: '전체 값', result: '비율', unit: '%' },
		change: { a: '이전 값', b: '이후 값', result: '증감률', unit: '%' }
	};

	let mode = $state<PercentMode>('of');
	let a = $state('');
	let b = $state('');

	const x = $derived(parseFloat(a) || 0);
	const y = $derived(parseFloat(b) || 0);
	const outcome = $derived(computePercent(mode, x, y));
	const text = $derived(copy[mode]);

	const missing = $derived(
		a === '' || b === ''
			? '두 값을 모두 입력하세요'
			: outcome === null
				? `${mode === 'ratio' ? '전체 값' : '이전 값'}은 0이 될 수 없습니다`
				: ''
	);
	const shown = $derived(
		outcome === null ? '' : (mode === 'change' && outcome > 0 ? '+' : '') + formatDecimal(outcome)
	);
	const note = $derived.by(() => {
		if (missing || outcome === null) return missing;
		const fa = formatDecimal(x, 4);
		const fb = formatDecimal(y, 4);
		if (mode === 'of') return `${fa}의 ${fb}%`;
		if (mode === 'ratio') return `${fa}은(는) ${fb}의 ${formatDecimal(outcome)}%`;
		const diff = y - x;
		return `${fa} → ${fb}, ${formatDecimal(Math.abs(diff), 4)} ${diff >= 0 ? '증가' : '감소'}`;
	});
</script>

<ToolPage title="퍼센트 계산기">
	{#snippet result()}
		<ResultCard label={text.result} value={missing ? null : shown} unit={text.unit} {note} />
	{/snippet}

	<Segmented legend="계산 방식" options={modes} bind:value={mode} />

	<NumberField id="a" label={text.a} bind:value={a} decimals={4} />
	<NumberField id="b" label={text.b} unit={text.bUnit} bind:value={b} decimals={4} />
</ToolPage>
