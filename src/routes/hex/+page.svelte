<script lang="ts">
	import ResultCard from '#lib/components/ResultCard.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import TextField from '#lib/components/TextField.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { cleanDigits, formatRadix, parseRadix, type Radix } from '#lib/radix/radix.ts';

	const MAX_DIGITS = 64;
	const names: Record<Radix, string> = { 2: '2진수', 8: '8진수', 10: '10진수', 16: '16진수' };
	const radixes: Radix[] = [2, 8, 10, 16];
	const options = radixes.map((r) => ({ id: String(r), label: names[r] }));

	let radixId = $state('10');
	let digits = $state('');

	const radix = $derived(Number(radixId) as Radix);
	const n = $derived(parseRadix(digits, radix));
	// Headline shows decimal, or hex when the input itself is decimal.
	const headline = $derived<Radix>(radix === 10 ? 16 : 10);

	// Keep the number when switching bases: rewrite the digits in the new base.
	let lastRadix: Radix = 10;
	$effect.pre(() => {
		if (radix === lastRadix) return;
		const value = parseRadix(digits, lastRadix);
		digits = value === null ? '' : value.toString(radix);
		lastRadix = radix;
	});
</script>

<ToolPage title="진법 변환기">
	{#snippet result()}
		<ResultCard
			label={names[headline]}
			value={n === null ? null : formatRadix(n, headline)}
			note={n === null ? '변환할 수를 입력하세요' : `${n.toString(2).length}비트`}
			rows={radixes
				.filter((r) => r !== radix)
				.map((r) => ({ label: names[r], value: n === null ? '—' : formatRadix(n, r) }))}
		/>
	{/snippet}

	<Segmented legend="입력 진법" {options} bind:value={radixId} />

	<TextField
		id="digits"
		label="{names[radix]} 입력"
		bind:value={digits}
		clean={(text: string) => cleanDigits(text, radix).slice(0, MAX_DIGITS)}
		placeholder={radix === 16 ? '예: FF' : radix === 2 ? '예: 1010' : '예: 255'}
	/>
</ToolPage>
