<script lang="ts">
	import { resolve } from '$app/paths';
	import { computeLoan, formatWon, koreanWon, type Method } from '#lib/loan/loan.ts';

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
	const MAX_RATE = 99.9;
	const RATE_STEP = 0.1;

	const amountSteps = [
		{ label: '+100만', value: 1_000_000 },
		{ label: '+1,000만', value: 10_000_000 },
		{ label: '+1억', value: 100_000_000 }
	];
	const yearPresets = [5, 10, 20, 30, 40];

	let amount = $state(100_000_000);
	let rate = $state('4.5');
	let years = $state('30');
	let method: Method = $state('equal');

	const months = $derived((parseInt(years, 10) || 0) * 12);
	// An empty field means "still typing"; show a prompt instead of a 0원 result.
	const missing = $derived(
		!amount
			? '대출금을 입력하세요'
			: rate === ''
				? '금리를 입력하세요'
				: !months
					? '기간을 입력하세요'
					: ''
	);
	const result = $derived(computeLoan(amount, parseFloat(rate) || 0, months / 12, method));
	const principalPct = $derived(
		result.total > 0 ? Math.round((amount / result.total) * 1000) / 10 : 100
	);
	const note = $derived(
		missing ||
			(method === 'equal'
				? `매달 같은 금액을 ${months}개월 동안 상환`
				: method === 'principal'
					? '원금은 매달 같고, 이자는 점점 줄어듭니다'
					: `만기에 원금 ${koreanWon(amount)}을 한 번에 상환`)
	);
	const won = (n: number) => (missing ? '—' : `${formatWon(n)}원`);

	function onAmount(e: Event & { currentTarget: HTMLInputElement }) {
		const el = e.currentTarget;
		// Keep the caret after the same digit when separators are re-inserted.
		const digitsBefore = el.value
			.slice(0, el.selectionStart ?? el.value.length)
			.replace(/\D/g, '').length;
		amount = Math.min(Number(el.value.replace(/\D/g, '')), MAX_AMOUNT);
		el.value = amount ? amount.toLocaleString('ko-KR') : '';
		let caret = 0;
		for (let seen = 0; caret < el.value.length && seen < digitsBefore; caret++) {
			if (/\d/.test(el.value[caret])) seen++;
		}
		el.setSelectionRange(caret, caret);
	}

	function stepRate(delta: number) {
		const next = Math.min(Math.max((parseFloat(rate) || 0) + delta, 0), MAX_RATE);
		rate = String(Math.round(next * 100) / 100);
	}

	function onRate(e: Event & { currentTarget: HTMLInputElement }) {
		const [whole, ...frac] = e.currentTarget.value.replace(/[^\d.]/g, '').split('.');
		rate = (frac.length ? `${whole}.${frac.join('')}` : whole).slice(0, 6);
		e.currentTarget.value = rate;
	}

	function onYears(e: Event & { currentTarget: HTMLInputElement }) {
		years = e.currentTarget.value.replace(/\D/g, '').slice(0, 2);
		e.currentTarget.value = years;
	}
</script>

<svelte:head>
	<title>대출 계산기</title>
</svelte:head>

<main>
	<header>
		<a class="round" href={resolve('/')} aria-label="뒤로">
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
				<path d="M15 5l-7 7 7 7" />
			</svg>
		</a>
		<h1>대출 계산기</h1>
	</header>

	<section class="result" aria-labelledby="result-title">
		<!-- Announce only the headline: the whole card would be re-read on every keystroke. -->
		<div class="headline" aria-live="polite">
			<h2 id="result-title">{monthlyLabels[method]}</h2>
			<p class="monthly">
				{won(result.monthly)}{#if !missing}<span>원</span>{/if}
			</p>
			<p class="note">{note}</p>
		</div>

		<div class="bar" aria-hidden="true">
			<span style:width="{missing ? 0 : principalPct}%"></span>
		</div>

		<dl>
			<div class="row">
				<dt><span class="dot principal" aria-hidden="true"></span>원금</dt>
				<dd>{won(amount)}</dd>
			</div>
			<div class="row">
				<dt><span class="dot" aria-hidden="true"></span>총 이자</dt>
				<dd>{won(result.interest)}</dd>
			</div>
			<div class="divider"></div>
			<div class="row total">
				<dt>총 상환금액</dt>
				<dd>{won(result.total)}</dd>
			</div>
		</dl>
	</section>

	<form class="card" onsubmit={(e) => e.preventDefault()}>
		<div class="field">
			<label for="amount">대출금</label>
			<div class="input">
				<input
					id="amount"
					inputmode="numeric"
					autocomplete="off"
					value={amount ? amount.toLocaleString('ko-KR') : ''}
					oninput={onAmount}
				/>
				<span class="unit">원</span>
			</div>
			<span class="hint">{koreanWon(amount)}</span>
			<div class="quick">
				{#each amountSteps as s (s.value)}
					<button
						type="button"
						class="chip small"
						onclick={() => (amount = Math.min(amount + s.value, MAX_AMOUNT))}
					>
						{s.label}
					</button>
				{/each}
				<button type="button" class="chip small" onclick={() => (amount = 0)}>지우기</button>
			</div>
		</div>

		<div class="field">
			<label for="rate">연 금리</label>
			<div class="stepper">
				<button
					type="button"
					class="round"
					aria-label="금리 0.1%p 내리기"
					onclick={() => stepRate(-RATE_STEP)}
				>
					−
				</button>
				<div class="input">
					<input id="rate" inputmode="decimal" autocomplete="off" value={rate} oninput={onRate} />
					<span class="unit">%</span>
				</div>
				<button
					type="button"
					class="round"
					aria-label="금리 0.1%p 올리기"
					onclick={() => stepRate(RATE_STEP)}
				>
					+
				</button>
			</div>
		</div>

		<div class="field">
			<label for="years">기간</label>
			<div class="input">
				<input id="years" inputmode="numeric" autocomplete="off" value={years} oninput={onYears} />
				<span class="unit">년</span>
			</div>
			<div class="quick years">
				{#each yearPresets as y (y)}
					<button
						type="button"
						class="chip small"
						aria-pressed={years === String(y)}
						onclick={() => (years = String(y))}
					>
						{y}년
					</button>
				{/each}
			</div>
		</div>

		<fieldset>
			<legend>상환 방식</legend>
			<div class="methods">
				{#each methods as m (m.id)}
					<button
						type="button"
						class="chip"
						aria-pressed={m.id === method}
						onclick={() => (method = m.id)}
					>
						{m.label}
					</button>
				{/each}
			</div>
		</fieldset>
	</form>
</main>

<style>
	main {
		max-width: 480px;
		margin: 0 auto;
		padding: 20px 16px var(--space-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	header {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
	}

	h1 {
		font-size: 17px;
		font-weight: 600;
		line-height: 1.24;
	}

	.round {
		width: 44px;
		height: 44px;
		border-radius: var(--radius-pill);
		background: var(--chip);
		color: var(--text);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		padding: var(--space-lg) var(--space-md);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
		background: var(--surface);
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: var(--space-xs);
	}

	label,
	legend {
		font-size: 14px;
		font-weight: 600;
		line-height: 1.29;
		letter-spacing: -0.224px;
		color: var(--text-secondary);
	}

	.input {
		display: flex;
		align-items: center;
		height: 44px;
		padding: 0 20px;
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
	}

	.input:focus-within {
		outline: 2px solid var(--color-primary-focus);
		outline-offset: 2px;
	}

	input {
		flex-grow: 1;
		min-width: 0;
		border: 0;
		outline: 0;
		background: transparent;
		font: inherit;
		font-size: 21px;
		font-weight: 600;
		letter-spacing: 0.231px;
		font-variant-numeric: tabular-nums;
		color: var(--text);
		text-align: right;
	}

	/* The wrapper draws the focus ring for the whole pill. */
	input:focus-visible {
		outline: 0;
	}

	.unit {
		margin-left: var(--space-xs);
		color: var(--text-secondary);
	}

	.hint {
		min-height: 16px;
		padding-right: 20px;
		font-size: 12px;
		letter-spacing: -0.12px;
		color: var(--text-secondary);
		text-align: right;
	}

	.quick {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-xs);
	}

	.quick.years {
		grid-template-columns: repeat(5, minmax(0, 1fr));
	}

	.stepper {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
	}

	.stepper .input {
		flex-grow: 1;
	}

	.stepper .round {
		flex-shrink: 0;
		border: 0;
		font-size: 21px;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		padding: 0;
		margin-bottom: var(--space-xs);
	}

	.methods {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-xs);
	}

	.chip {
		height: 44px;
		padding: 0 var(--space-xs);
		border: 1px solid var(--line);
		border-radius: var(--radius-pill);
		background: var(--surface);
		color: var(--text);
		font-size: 14px;
		letter-spacing: -0.224px;
	}

	.chip.small {
		height: 36px;
		padding: 0;
		font-size: 14px;
	}

	.chip[aria-pressed='true'] {
		border: 2px solid var(--color-primary-focus);
		font-weight: 600;
	}

	.result {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		padding: var(--space-lg);
		border-radius: var(--radius-lg);
		background: var(--tile);
		color: var(--color-on-dark);
		font-variant-numeric: tabular-nums;
	}

	.headline {
		display: flex;
		flex-direction: column;
		gap: var(--space-xxs);
	}

	h2,
	.note,
	dt {
		font-size: 14px;
		letter-spacing: -0.224px;
		color: var(--color-body-muted);
	}

	h2 {
		font-weight: 600;
		line-height: 1.29;
	}

	.note {
		line-height: 1.43;
	}

	.monthly {
		font-family: var(--font-display);
		font-size: 40px;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.28px;
	}

	.monthly span {
		margin-left: var(--space-xxs);
		font-size: 21px;
		letter-spacing: 0.231px;
	}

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

	dl {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	dt {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
	}

	dd {
		margin: 0;
	}

	.dot {
		width: 8px;
		height: 8px;
		border-radius: var(--radius-pill);
		background: var(--color-body-muted);
	}

	.dot.principal {
		background: var(--color-primary-on-dark);
	}

	.divider {
		height: 1px;
		background: rgba(255, 255, 255, 0.12);
	}

	.total dt {
		font-size: 17px;
		font-weight: 600;
		letter-spacing: -0.374px;
		color: var(--color-on-dark);
	}

	.total dd {
		font-size: 21px;
		font-weight: 600;
		letter-spacing: 0.231px;
	}
</style>
