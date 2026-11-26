<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import {
		evaluate,
		formatNumber,
		keyFromKeyboard,
		preview,
		prettyExpr,
		press,
		toExpr,
		type CalcState,
		type Key
	} from '#lib/calc/expression.ts';

	type Entry = { expr: string; result: string; raw: string };

	const HISTORY_KEY = 'calc.history';
	const HISTORY_LIMIT = 30;

	const keys: { label: string; key: Key | '='; kind: 'num' | 'fn' | 'op' | 'eq'; aria?: string }[] =
		[
			{ label: 'AC', key: 'AC', kind: 'fn', aria: '전체 지우기' },
			{ label: '( )', key: '()', kind: 'fn', aria: '괄호' },
			{ label: '%', key: '%', kind: 'fn', aria: '퍼센트' },
			{ label: '÷', key: '÷', kind: 'op', aria: '나누기' },
			{ label: '7', key: '7', kind: 'num' },
			{ label: '8', key: '8', kind: 'num' },
			{ label: '9', key: '9', kind: 'num' },
			{ label: '×', key: '×', kind: 'op', aria: '곱하기' },
			{ label: '4', key: '4', kind: 'num' },
			{ label: '5', key: '5', kind: 'num' },
			{ label: '6', key: '6', kind: 'num' },
			{ label: '−', key: '−', kind: 'op', aria: '빼기' },
			{ label: '1', key: '1', kind: 'num' },
			{ label: '2', key: '2', kind: 'num' },
			{ label: '3', key: '3', kind: 'num' },
			{ label: '+', key: '+', kind: 'op', aria: '더하기' },
			{ label: '0', key: '0', kind: 'num' },
			{ label: '.', key: '.', kind: 'num', aria: '소수점' },
			{ label: '⌫', key: 'del', kind: 'num', aria: '한 글자 지우기' },
			{ label: '=', key: '=', kind: 'eq', aria: '계산' }
		];

	let calc: CalcState = $state({ expr: '', done: false });
	let history: Entry[] = $state([]);
	let sheetOpen = $state(false);

	const shown = $derived(calc.expr === '' ? '0' : prettyExpr(calc.expr));
	const live = $derived(preview(calc));
	const exprSize = $derived(shown.length > 22 ? 34 : shown.length > 14 ? 40 : 56);

	onMount(() => {
		try {
			const saved = localStorage.getItem(HISTORY_KEY);
			if (saved) history = JSON.parse(saved) as Entry[];
		} catch {
			// Storage can be unavailable (private mode); history just stays in memory.
		}
	});

	function saveHistory() {
		try {
			localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
		} catch {
			// See onMount.
		}
	}

	function onKey(key: Key | '=') {
		if (key !== '=') {
			calc = press(calc, key);
			return;
		}
		try {
			const v = evaluate(calc.expr);
			history = [
				{ expr: prettyExpr(calc.expr), result: formatNumber(v), raw: toExpr(v) },
				...history
			].slice(0, HISTORY_LIMIT);
			saveHistory();
			calc = { expr: toExpr(v), done: true };
		} catch {
			// Incomplete expression: ignore '=' like a physical calculator.
		}
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		if (sheetOpen) {
			if (event.key === 'Escape') sheetOpen = false;
			return;
		}
		const key = keyFromKeyboard(event.key);
		if (key === null) return;
		// Stop Enter from also clicking a keypad button that still has focus.
		event.preventDefault();
		onKey(key);
	}

	function loadEntry(entry: Entry) {
		calc = { expr: entry.raw, done: true };
		sheetOpen = false;
	}

	function clearHistory() {
		history = [];
		saveHistory();
	}
</script>

<svelte:window onkeydown={onKeydown} />

<svelte:head>
	<title>일반 계산기</title>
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
		<h1>일반 계산기</h1>
		<button class="round" aria-label="계산 기록" onclick={() => (sheetOpen = true)}>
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
				<path d="M3 12a9 9 0 103-6.7M3 4v5h5M12 8v4l3 2" />
			</svg>
		</button>
	</header>

	<output aria-live="polite">
		<span class="expr" style:font-size="{exprSize}px">{shown}</span>
		<span class="preview">{live}</span>
	</output>

	<div class="keypad">
		{#each keys as k (k.key)}
			<button class="key {k.kind}" aria-label={k.aria ?? k.label} onclick={() => onKey(k.key)}>
				{k.label}
			</button>
		{/each}
	</div>

	{#if sheetOpen}
		<div class="sheet-wrap">
			<button class="scrim" aria-label="기록 닫기" onclick={() => (sheetOpen = false)}></button>
			<section class="sheet" aria-labelledby="hist-title">
				<span class="grabber" aria-hidden="true"></span>
				<div class="sheet-head">
					<h2 id="hist-title">계산 기록</h2>
					<button class="text-btn" onclick={clearHistory}>전체 삭제</button>
				</div>
				{#if history.length === 0}
					<p class="empty">아직 계산 기록이 없습니다</p>
				{:else}
					<div class="entries">
						{#each history as entry, i (i)}
							<button class="entry" onclick={() => loadEntry(entry)}>
								<span class="entry-expr">{entry.expr}</span>
								<span class="entry-result">= {entry.result}</span>
							</button>
						{/each}
					</div>
				{/if}
			</section>
		</div>
	{/if}
</main>

<style>
	main {
		position: relative;
		overflow: hidden;
		max-width: 480px;
		height: 100dvh;
		margin: 0 auto;
		padding: 20px 16px var(--space-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-xs);
	}

	h1 {
		font-size: 17px;
		font-weight: 600;
		line-height: 1.24;
	}

	.round {
		width: 44px;
		height: 44px;
		border: 0;
		border-radius: var(--radius-pill);
		background: var(--chip);
		color: var(--text);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	output {
		flex-grow: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: flex-end;
		gap: var(--space-xs);
		padding: 0 var(--space-xxs) var(--space-xs);
		text-align: right;
		font-family: var(--font-display);
		font-variant-numeric: tabular-nums;
	}

	.expr {
		font-weight: 300;
		line-height: 1.07;
		letter-spacing: -0.28px;
		overflow-wrap: anywhere;
	}

	.preview {
		font-size: 24px;
		line-height: 1.25;
		min-height: 30px;
		color: var(--text-tertiary);
	}

	.keypad {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-sm);
	}

	.key {
		height: 76px;
		border: 0;
		border-radius: var(--radius-pill);
		font-family: var(--font-display);
		font-size: 28px;
		font-weight: 600;
	}

	.num {
		background: var(--key-num);
		color: var(--key-num-text);
		font-weight: 400;
	}

	.fn {
		background: var(--key-fn);
		color: var(--key-fn-text);
		font-size: 21px;
	}

	.op {
		background: var(--key-op);
		color: var(--key-op-text);
	}

	.eq {
		background: var(--key-eq);
		color: var(--key-eq-text);
	}

	.sheet-wrap {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
	}

	.scrim {
		position: absolute;
		inset: 0;
		border: 0;
		background: var(--scrim);
	}

	.scrim:active {
		transform: none;
	}

	.sheet {
		position: relative;
		max-height: 60%;
		padding: var(--space-sm) 16px var(--space-lg);
		border-radius: var(--radius-lg) var(--radius-lg) 0 0;
		background: var(--surface);
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.grabber {
		align-self: center;
		width: 40px;
		height: 4px;
		border-radius: var(--radius-pill);
		background: var(--line);
	}

	.sheet-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	h2 {
		font-size: 21px;
		font-weight: 600;
		line-height: 1.19;
		letter-spacing: 0.231px;
	}

	.text-btn {
		min-height: 44px;
		padding: 0 var(--space-sm);
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--link);
	}

	.empty {
		padding: var(--space-xl) 0;
		text-align: center;
		font-size: 14px;
		letter-spacing: -0.224px;
		color: var(--text-secondary);
	}

	.entries {
		display: flex;
		flex-direction: column;
		gap: var(--space-xxs);
		overflow-y: auto;
	}

	.entry {
		border: 0;
		border-radius: var(--radius-md);
		padding: var(--space-xs) var(--space-sm);
		background: transparent;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 2px;
		font-variant-numeric: tabular-nums;
	}

	.entry-expr {
		font-size: 14px;
		letter-spacing: -0.224px;
		color: var(--text-secondary);
	}

	.entry-result {
		font-size: 21px;
		font-weight: 600;
		letter-spacing: 0.231px;
	}
</style>
