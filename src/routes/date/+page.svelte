<script lang="ts">
	import { onMount } from 'svelte';
	import DateField from '#lib/components/DateField.svelte';
	import NumberField from '#lib/components/NumberField.svelte';
	import ResultCard from '#lib/components/ResultCard.svelte';
	import Segmented from '#lib/components/Segmented.svelte';
	import ToolPage from '#lib/components/ToolPage.svelte';
	import {
		dDayLabel,
		formatDate,
		milestones,
		parseDate,
		today as getToday,
		toIso,
		ymdBetween
	} from '#lib/date/date.ts';

	type Mode = 'dday' | 'between' | 'add' | 'anniv';
	const modes: { id: Mode; label: string }[] = [
		{ id: 'dday', label: 'D-Day' },
		{ id: 'between', label: '기간' },
		{ id: 'add', label: '더하기' },
		{ id: 'anniv', label: '기념일' }
	];

	let mode = $state<Mode>('dday');
	// "Today" is the viewer's date, so it is only known in the browser, never at build time.
	let today = $state<number | null>(null);
	let target = $state('');
	let start = $state('');
	let end = $state('');
	let includeStart = $state<'no' | 'yes'>('no');
	let base = $state('');
	let days = $state('100');
	let direction = $state<'after' | 'before'>('after');

	onMount(() => {
		today = getToday();
		start = base = toIso(today);
	});

	type View = {
		label: string;
		value: string | null;
		unit?: string;
		note: string;
		rows?: { label: string; value: string }[];
	};

	const view: View = $derived.by(() => {
		const now = today;
		if (now === null) return { label: '', value: null, note: '' };

		if (mode === 'dday') {
			const t = parseDate(target);
			if (t === null) return { label: 'D-Day', value: null, note: '목표 날짜를 고르세요' };
			const diff = t - now;
			return {
				label: 'D-Day',
				value: dDayLabel(t, now),
				note:
					diff === 0
						? '바로 오늘입니다'
						: diff > 0
							? `${diff.toLocaleString('ko-KR')}일 남았습니다`
							: `${(-diff).toLocaleString('ko-KR')}일 지났습니다`,
				rows: [
					{ label: '오늘', value: formatDate(now) },
					{ label: '목표일', value: formatDate(t) }
				]
			};
		}

		if (mode === 'between') {
			const a = parseDate(start);
			const b = parseDate(end);
			if (a === null || b === null) {
				return { label: '기간', value: null, note: '시작일과 종료일을 고르세요' };
			}
			const [from, to] = a <= b ? [a, b] : [b, a];
			const span = to - from + (includeStart === 'yes' ? 1 : 0);
			const ymd = ymdBetween(from, to);
			return {
				label: '기간',
				value: span.toLocaleString('ko-KR'),
				unit: '일',
				note: includeStart === 'yes' ? '시작일을 1일로 셉니다' : '시작일은 세지 않습니다',
				rows: [
					{ label: '주 단위', value: `${Math.floor(span / 7)}주 ${span % 7}일` },
					{ label: '달력 기준', value: `${ymd.years}년 ${ymd.months}개월 ${ymd.days}일` }
				]
			};
		}

		if (mode === 'add') {
			const b = parseDate(base);
			const n = parseInt(days, 10);
			if (b === null) return { label: '결과 날짜', value: null, note: '기준 날짜를 고르세요' };
			if (Number.isNaN(n)) return { label: '결과 날짜', value: null, note: '일수를 입력하세요' };
			const resultDay = b + (direction === 'after' ? n : -n);
			return {
				label: '결과 날짜',
				value: formatDate(resultDay),
				note: `${formatDate(b)}부터 ${n.toLocaleString('ko-KR')}일 ${direction === 'after' ? '후' : '전'}`,
				rows: [{ label: '오늘 기준', value: dDayLabel(resultDay, now) }]
			};
		}

		const s = parseDate(start);
		if (s === null) return { label: '오늘은', value: null, note: '시작일을 고르세요' };
		const nth = now - s + 1;
		return {
			label: '오늘은',
			value: nth > 0 ? nth.toLocaleString('ko-KR') : '—',
			unit: nth > 0 ? '일째' : undefined,
			note: nth > 0 ? '시작일을 1일로 셉니다' : '시작일이 아직 오지 않았습니다',
			rows: milestones(s).map((m) => ({
				label: m.label,
				value: `${formatDate(m.day)} · ${dDayLabel(m.day, now)}`
			}))
		};
	});
</script>

<ToolPage title="날짜 계산기">
	{#snippet result()}
		<ResultCard
			label={view.label}
			value={view.value}
			unit={view.unit}
			note={view.note}
			rows={view.rows}
		/>
	{/snippet}

	<Segmented legend="계산 방식" options={modes} bind:value={mode} />

	{#if mode === 'dday'}
		<DateField id="target" label="목표 날짜" bind:value={target} />
	{:else if mode === 'between'}
		<DateField id="start" label="시작일" bind:value={start} />
		<DateField id="end" label="종료일" bind:value={end} />
		<Segmented
			legend="시작일"
			options={[
				{ id: 'no', label: '세지 않음' },
				{ id: 'yes', label: '1일로 셈' }
			]}
			bind:value={includeStart}
		/>
	{:else if mode === 'add'}
		<DateField id="base" label="기준 날짜" bind:value={base} />
		<NumberField id="days" label="일수" unit="일" bind:value={days} maxIntDigits={5} />
		<Segmented
			legend="방향"
			options={[
				{ id: 'after', label: '이후' },
				{ id: 'before', label: '이전' }
			]}
			bind:value={direction}
		/>
	{:else}
		<DateField id="start" label="시작일" bind:value={start} />
	{/if}
</ToolPage>
