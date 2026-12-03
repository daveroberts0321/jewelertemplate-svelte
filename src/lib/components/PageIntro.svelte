<script lang="ts">
	let { eyebrow, title, description = '' }: { eyebrow: string; title: string; description?: string } = $props();
</script>

<section class="page-intro">
	<div class="wrap page-intro-grid">
		<div>
			{#if eyebrow}<div class="eyebrow">{eyebrow}</div>{/if}
			<h1 class="display page-intro-title">{title}</h1>
		</div>
		{#if description}<p class="page-intro-description">{description}</p>{/if}
	</div>
</section>
