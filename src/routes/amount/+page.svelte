<script lang="ts">
	import Chips from '#lib/components/Chips.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import { hangulAmount, koreanAmount } from '#lib/format.ts';
	import { display, sanitize } from '#lib/number-input.ts';

	// 20 digits reaches 9,999경; kept as a string so long numbers stay exact.
	const MAX_DIGITS = 20;

	let digits = $state('');
	let pasteFailed = $state(false);

	const reading = $derived(koreanAmount(digits));

	async function paste() {
		try {
			digits = sanitize(await navigator.clipboard.readText(), 0, MAX_DIGITS);
			pasteFailed = false;
		} catch {
			// Clipboard access can be denied; the field still accepts a normal paste.
			pasteFailed = true;
		}
	}
</script>

<ToolPage title="금액 읽기">
	{#snippet result()}
		<ResultCard
			label="한글 금액"
			value={reading || null}
			unit="원"
			note={reading ? `${digits.length}자리` : '숫자를 입력하거나 붙여넣으세요'}
			rows={[
				{ label: '숫자', value: reading ? display(digits) : '—' },
				{ label: '한글', value: reading ? hangulAmount(digits) : '—' }
			]}
		/>
	{/snippet}

	<NumberField
		id="digits"
		label="금액"
		unit="원"
		bind:value={digits}
		maxIntDigits={MAX_DIGITS}
		hint={pasteFailed ? '클립보드를 읽을 수 없어요. 입력칸에 직접 붙여넣으세요' : undefined}
	>
		<Chips
			items={[
				{ label: '붙여넣기', onclick: paste },
				{ label: '지우기', onclick: () => (digits = '') }
			]}
		/>
	</NumberField>
</ToolPage>
