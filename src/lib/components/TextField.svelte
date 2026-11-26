<!--
	Free-text input in the shared pill style. `clean` filters every keystroke,
	e.g. to keep only the digits valid for a number base.
-->
<script lang="ts">
	let {
		id,
		label,
		value = $bindable(),
		clean,
		placeholder
	}: {
		id: string;
		label: string;
		value: string;
		clean: (text: string) => string;
		placeholder?: string;
	} = $props();

	function onInput(e: Event & { currentTarget: HTMLInputElement }) {
		value = clean(e.currentTarget.value);
		// Rewrite even when `value` did not change, so rejected characters disappear.
		e.currentTarget.value = value;
	}
</script>

<div class="field">
	<label class="field-label" for={id}>{label}</label>
	<input
		class="pill"
		{id}
		{value}
		{placeholder}
		autocomplete="off"
		autocapitalize="off"
		spellcheck="false"
		oninput={onInput}
	/>
</div>
