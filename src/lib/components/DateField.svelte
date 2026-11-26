<!-- Native date picker in the shared pill style. `value` is "YYYY-MM-DD" or "". -->
<script lang="ts">
	let { id, label, value = $bindable() }: { id: string; label: string; value: string } = $props();
</script>

<div class="field">
	<label class="field-label" for={id}>{label}</label>
	<input class="pill" type="date" {id} bind:value />
</div>
