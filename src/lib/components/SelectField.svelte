<!-- Native select in the shared pill style. -->
<script lang="ts">
	let {
		id,
		label,
		options,
		value = $bindable()
	}: {
		id: string;
		label: string;
		options: { id: string; label: string }[];
		value: string;
	} = $props();
</script>

<div class="field">
	<label class="field-label" for={id}>{label}</label>
	<select class="pill" {id} bind:value>
		{#each options as option (option.id)}
			<option value={option.id}>{option.label}</option>
		{/each}
	</select>
</div>
