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
	<div class="wrap">
		<select class="pill" {id} bind:value>
			{#each options as option (option.id)}
				<option value={option.id}>{option.label}</option>
			{/each}
		</select>
		<!-- Own chevron: the native arrow sits flush against the pill edge. -->
		<svg
			aria-hidden="true"
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="2.2"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="M6 9l6 6 6-6" />
		</svg>
	</div>
</div>

<style>
	.wrap {
		position: relative;
	}

	select {
		appearance: none;
		padding-right: 48px;
	}

	svg {
		position: absolute;
		top: 50%;
		right: 20px;
		transform: translateY(-50%);
		pointer-events: none;
		color: var(--text-secondary);
	}
</style>
